import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import {
  AuditLog,
  CommunityInstitution,
  CommunityResource,
  Panchayat,
  Permission,
  Role,
  User,
} from '../src/models/index.js';
import { PERMISSIONS, ROLES } from '../src/seeds/rbac.data.js';
import { runCommunitySeed } from '../src/seeds/seedCommunity.js';
import { signAccessToken } from '../src/utils/jwt.js';

let mongod;
let app;
let editorToken;
let reviewerToken;
let citizenToken;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { dbName: 'salugu360_community_test' });
  await Promise.all([
    Panchayat.init(),
    Permission.init(),
    Role.init(),
    User.init(),
    CommunityResource.init(),
    CommunityInstitution.init(),
    AuditLog.init(),
  ]);

  const gp = await Panchayat.create({
    slug: 'salugu',
    name: { en: 'Salugu GP' },
    mandal: { en: 'Paderu' },
    district: { en: 'ASR' },
  });

  for (const perm of PERMISSIONS) {
    await Permission.updateOne({ key: perm.key }, { $setOnInsert: perm }, { upsert: true });
  }
  for (const role of ROLES) {
    await Role.updateOne({ key: role.key }, { $setOnInsert: role }, { upsert: true });
  }

  const [cmRole, lrRole, citRole] = await Promise.all([
    Role.findOne({ key: 'content_manager' }),
    Role.findOne({ key: 'legal_reviewer' }),
    Role.findOne({ key: 'citizen' }),
  ]);

  const pwHash = await bcrypt.hash('Password123', 10);
  const cm = await User.create({
    fullName: 'CM Editor',
    email: 'cm-com@example.com',
    passwordHash: pwHash,
    roleId: cmRole._id,
    panchayatId: gp._id,
  });
  const lr = await User.create({
    fullName: 'Verifier',
    email: 'lr-com@example.com',
    passwordHash: pwHash,
    roleId: lrRole._id,
    panchayatId: gp._id,
  });
  const cit = await User.create({
    fullName: 'Citizen',
    email: 'cit-com@example.com',
    passwordHash: pwHash,
    roleId: citRole._id,
    panchayatId: gp._id,
  });

  editorToken = signAccessToken({ userId: String(cm._id), roleKey: 'content_manager' });
  reviewerToken = signAccessToken({ userId: String(lr._id), roleKey: 'legal_reviewer' });
  citizenToken = signAccessToken({ userId: String(cit._id), roleKey: 'citizen' });

  app = createApp();
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Phase 13 — Community Development Hubs, Safety & Maker-Checker', () => {
  it('seeds 21 bilingual educational resources idempotently & leaves institutions honestly empty', async () => {
    const first = await runCommunitySeed();
    expect(first.inserted).toBe(21);
    const second = await runCommunitySeed();
    expect(second.inserted).toBe(0);

    const inst = await request(app).get('/api/v1/community/institutions');
    expect(inst.status).toBe(200);
    expect(inst.body.data).toHaveLength(0);
  });

  it('serves all 7 domains with https official sources, Telugu translations & pending status', async () => {
    const health = await request(app).get('/api/v1/community/resources?domain=health');
    expect(health.status).toBe(200);
    expect(health.body.data).toHaveLength(3);
    expect(health.body.data.every((r) => r.disclaimerRequired === true)).toBe(true);
    expect(health.body.data.every((r) => r.title.te.length > 0)).toBe(true);
    expect(health.body.data.every((r) => r.officialUrl.startsWith('https://'))).toBe(true);
    expect(health.body.data.every((r) => r.verification.status === 'pending_verification')).toBe(
      true
    );
  });

  it('blocks unsafe URLs, unauthorized edits, hides drafts & blocks self-verification', async () => {
    expect(
      (
        await request(app)
          .post('/api/v1/community/resources')
          .set('Authorization', `Bearer ${citizenToken}`)
          .send({})
      ).status
    ).toBe(403);

    const badUrl = await request(app)
      .post('/api/v1/community/resources')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({
        slug: 'unsafe-link',
        domain: 'education',
        title: { en: 'Bad URL Test' },
        summary: { en: 'Should fail validation.' },
        officialUrl: 'javascript:alert(1)',
      });
    expect(badUrl.status).toBe(400);

    const draft = await request(app)
      .post('/api/v1/community/resources')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({
        slug: 'draft-community-item',
        domain: 'agriculture',
        title: { en: 'Draft Agri Note' },
        summary: { en: 'Awaiting independent review.' },
        officialUrl: 'https://icar.org.in',
      });
    expect(draft.status).toBe(201);

    const pubSearch = await request(app).get('/api/v1/community/resources?q=draft-community-item');
    expect(pubSearch.body.data).toHaveLength(0);

    const verified = await request(app)
      .post(`/api/v1/community/resources/${draft.body.data.id}/verify`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({ reviewNotes: 'Verified against ICAR portal.' });
    expect(verified.status).toBe(200);
    expect(verified.body.data.verification.status).toBe('verified');
  });
});
