import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import {
  AuditLog,
  CitizenService,
  Panchayat,
  Permission,
  Role,
  Scheme,
  User,
} from '../src/models/index.js';
import { PERMISSIONS, ROLES } from '../src/seeds/rbac.data.js';
import { runSchemesSeed } from '../src/seeds/seedSchemes.js';
import { signAccessToken } from '../src/utils/jwt.js';

let mongod;
let app;
let contentToken;
let reviewerToken;
let citizenToken;
let adminToken;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { dbName: 'salugu360_schemes_test' });
  await Promise.all([
    Panchayat.init(),
    Permission.init(),
    Role.init(),
    User.init(),
    Scheme.init(),
    CitizenService.init(),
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

  const [cmRole, lrRole, citRole, adminRole] = await Promise.all([
    Role.findOne({ key: 'content_manager' }),
    Role.findOne({ key: 'legal_reviewer' }),
    Role.findOne({ key: 'citizen' }),
    Role.findOne({ key: 'panchayat_admin' }),
  ]);

  const pwHash = await bcrypt.hash('Password123', 10);
  const cm = await User.create({
    fullName: 'Scheme Editor',
    email: 'cm-sch@example.com',
    passwordHash: pwHash,
    roleId: cmRole._id,
    panchayatId: gp._id,
  });
  const lr = await User.create({
    fullName: 'Scheme Verifier',
    email: 'lr-sch@example.com',
    passwordHash: pwHash,
    roleId: lrRole._id,
    panchayatId: gp._id,
  });
  const cit = await User.create({
    fullName: 'Citizen Reader',
    email: 'cit-sch@example.com',
    passwordHash: pwHash,
    roleId: citRole._id,
    panchayatId: gp._id,
  });
  const adm = await User.create({
    fullName: 'Panchayat Admin',
    email: 'adm-sch@example.com',
    passwordHash: pwHash,
    roleId: adminRole._id,
    panchayatId: gp._id,
  });

  contentToken = signAccessToken({ userId: String(cm._id), roleKey: 'content_manager' });
  reviewerToken = signAccessToken({ userId: String(lr._id), roleKey: 'legal_reviewer' });
  citizenToken = signAccessToken({ userId: String(cit._id), roleKey: 'citizen' });
  adminToken = signAccessToken({ userId: String(adm._id), roleKey: 'panchayat_admin' });

  app = createApp();
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Phase 11 — Government Schemes, Advisory Eligibility & Citizen Services', () => {
  let draftId;

  it('seeds 18 schemes across all 18 categories & 15 verified services idempotently', async () => {
    const first = await runSchemesSeed();
    expect(first.schemesInserted).toBe(18);
    expect(first.servicesInserted).toBe(15);

    const second = await runSchemesSeed();
    expect(second.schemesInserted).toBe(0);
    expect(second.servicesInserted).toBe(0);
  });

  it('serves bilingual search, categories, advisory eligibility (zero PII stored) & official services', async () => {
    const list = await request(app).get('/api/v1/schemes?q=scholarship');
    expect(list.status).toBe(200);
    expect(list.body.data.length).toBeGreaterThanOrEqual(1);
    expect(list.body.data[0].title.te).toBeTruthy();
    expect(list.body.data[0].verification.status).toBe('pending_verification');

    const cats = await request(app).get('/api/v1/schemes/categories');
    expect(cats.status).toBe(200);
    expect(cats.body.data).toHaveLength(18);
    expect(cats.body.data.every((c) => c.count === 1)).toBe(true);

    const elig = await request(app)
      .post('/api/v1/schemes/eligibility')
      .send({ tags: ['student', 'st'] });
    expect(elig.status).toBe(200);
    expect(elig.body.data.storedPii).toBe(false);
    expect(elig.body.data.matchedCount).toBeGreaterThanOrEqual(2);
    expect(elig.body.data.disclaimer).toMatch(/Advisory results only/i);

    const services = await request(app).get('/api/v1/schemes/services?category=certificates');
    expect(services.status).toBe(200);
    expect(services.body.data.length).toBeGreaterThanOrEqual(3);
    expect(services.body.data.every((s) => s.officialUrl.startsWith('https://'))).toBe(true);
  });

  it('hides draft schemes publicly, enforces Maker-Checker self-verify block & records AuditLog', async () => {
    // Unauthorized & citizen blocked
    expect((await request(app).post('/api/v1/schemes').send({})).status).toBe(401);
    expect(
      (
        await request(app)
          .post('/api/v1/schemes')
          .set('Authorization', `Bearer ${citizenToken}`)
          .send({})
      ).status
    ).toBe(403);

    // Content manager drafts new scheme
    const created = await request(app)
      .post('/api/v1/schemes')
      .set('Authorization', `Bearer ${contentToken}`)
      .send({
        slug: 'test-draft-scheme',
        title: { en: 'Draft Scheme Test', te: 'ముసాయిదా పథకం' },
        category: 'tribal_welfare',
        department: 'Test Dept',
        objective: { en: 'Testing Maker-Checker workflow.' },
        eligibility: { en: 'Test criteria.' },
        benefits: { en: 'Pending verification.' },
        applicationProcess: { en: 'Official portal only.' },
        officialUrl: 'https://www.myscheme.gov.in',
      });
    expect(created.status).toBe(201);
    draftId = created.body.data.id;

    // Draft hidden publicly
    expect((await request(app).get('/api/v1/schemes/test-draft-scheme')).status).toBe(404);

    // Cannot publish unverified draft
    expect(
      (
        await request(app)
          .post(`/api/v1/schemes/${draftId}/publish`)
          .set('Authorization', `Bearer ${reviewerToken}`)
      ).status
    ).toBe(400);

    // Even Panchayat Admin cannot self-verify their own draft
    const own = await request(app)
      .post('/api/v1/schemes')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: 'admin-own-scheme',
        title: { en: 'Admin Own Scheme' },
        category: 'tribal_welfare',
        department: 'Test Dept',
        objective: { en: 'Testing self-verify block.' },
        eligibility: { en: 'Test' },
        benefits: { en: 'Test' },
        applicationProcess: { en: 'Test' },
        officialUrl: 'https://tribal.nic.in',
      });
    expect(own.status).toBe(201);
    const selfVerify = await request(app)
      .post(`/api/v1/schemes/${own.body.data.id}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reviewNotes: 'Self attempt' });
    expect(selfVerify.status).toBe(403);
    expect(selfVerify.body.error.code).toBe('SELF_VERIFICATION_BLOCKED');

    // Reviewer verifies & publishes content manager's draft
    const verified = await request(app)
      .post(`/api/v1/schemes/${draftId}/verify`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({ reviewNotes: 'Checked against myscheme.gov.in.' });
    expect(verified.status).toBe(200);
    expect(verified.body.data.verification.status).toBe('verified');

    const pub = await request(app)
      .post(`/api/v1/schemes/${draftId}/publish`)
      .set('Authorization', `Bearer ${reviewerToken}`);
    expect(pub.status).toBe(200);

    const nowPub = await request(app).get('/api/v1/schemes/test-draft-scheme');
    expect(nowPub.status).toBe(200);

    expect(await AuditLog.countDocuments({ resourceType: 'scheme' })).toBeGreaterThanOrEqual(4);
  });
});
