import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import {
  AuditLog,
  LegalArticle,
  LegalSource,
  Panchayat,
  Permission,
  Role,
  User,
} from '../src/models/index.js';
import { PERMISSIONS, ROLES } from '../src/seeds/rbac.data.js';
import { runLegalSeed } from '../src/seeds/seedLegal.js';
import { signAccessToken } from '../src/utils/jwt.js';

let mongod;
let app;
let contentToken;
let reviewerToken;
let citizenToken;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { dbName: 'salugu360_legal_test' });
  await Promise.all([
    Panchayat.init(),
    Permission.init(),
    Role.init(),
    User.init(),
    LegalSource.init(),
    LegalArticle.init(),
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
    fullName: 'Content Editor',
    email: 'cm-legal@example.com',
    passwordHash: pwHash,
    roleId: cmRole._id,
    panchayatId: gp._id,
  });
  const lr = await User.create({
    fullName: 'Legal Reviewer',
    email: 'lr-legal@example.com',
    passwordHash: pwHash,
    roleId: lrRole._id,
    panchayatId: gp._id,
  });
  const cit = await User.create({
    fullName: 'Citizen User',
    email: 'cit-legal@example.com',
    passwordHash: pwHash,
    roleId: citRole._id,
    panchayatId: gp._id,
  });

  contentToken = signAccessToken({ userId: String(cm._id), roleKey: 'content_manager' });
  reviewerToken = signAccessToken({ userId: String(lr._id), roleKey: 'legal_reviewer' });
  citizenToken = signAccessToken({ userId: String(cit._id), roleKey: 'citizen' });

  app = createApp();
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Phase 9 — Tribal Constitutional & Legal Rights Centre', () => {
  let sourceId;
  let draftId;

  it('seeds primary sources & bilingual articles idempotently without duplicating records', async () => {
    const first = await runLegalSeed();
    expect(first.sourcesInserted).toBeGreaterThanOrEqual(10);
    expect(first.articlesInserted).toBeGreaterThanOrEqual(10);

    const second = await runLegalSeed();
    expect(second.sourcesInserted).toBe(0);
    expect(second.articlesInserted).toBe(0);

    const src = await LegalSource.findOne({ slug: 'constitution-of-india' }).lean();
    sourceId = String(src._id);
  });

  it('serves published bilingual articles, search, constitution index, sources, and assistance', async () => {
    const list = await request(app).get('/api/v1/legal/articles?q=1%2F70');
    expect(list.status).toBe(200);
    expect(list.body.data.length).toBeGreaterThanOrEqual(1);
    expect(list.body.data[0].disclaimerRequired).toBe(true);
    expect(list.body.data[0].title.te).toBeTruthy();
    expect(list.body.data[0].sources.length).toBeGreaterThanOrEqual(1);

    const detail = await request(app).get('/api/v1/legal/articles/ap-ltr-1959-1970-awareness');
    expect(detail.status).toBe(200);
    expect(detail.body.data.verification.status).toBe('pending_verification');
    expect(detail.body.data.timeline.length).toBe(3);

    const constIdx = await request(app).get('/api/v1/legal/constitution');
    expect(constIdx.status).toBe(200);
    expect(constIdx.body.data.some((x) => x.article === 'Article 244')).toBe(true);

    const assist = await request(app).get('/api/v1/legal/assistance?issue=land_transfer');
    expect(assist.status).toBe(200);
    expect(assist.body.data).toHaveLength(1);
    expect(assist.body.data[0].freeLegalAid).toContain('15100');

    const sources = await request(app).get('/api/v1/legal/sources');
    expect(sources.status).toBe(200);
    expect(sources.body.data.every((s) => s.officialUrl.startsWith('https://'))).toBe(true);
  });

  it('hides draft articles from public endpoints and blocks unauthorized mutations', async () => {
    // Unauthenticated & citizen cannot draft
    expect(
      (
        await request(app).post('/api/v1/legal/articles').send({
          slug: 'unauth-draft',
        })
      ).status
    ).toBe(401);

    expect(
      (
        await request(app)
          .post('/api/v1/legal/articles')
          .set('Authorization', `Bearer ${citizenToken}`)
          .send({ slug: 'cit-draft' })
      ).status
    ).toBe(403);

    // Content manager creates draft
    const created = await request(app)
      .post('/api/v1/legal/articles')
      .set('Authorization', `Bearer ${contentToken}`)
      .send({
        slug: 'test-draft-awareness',
        title: { en: 'Draft Tribal Notice', te: 'ముసాయిదా గిరిజన నోటీసు' },
        category: 'legal_aid',
        provisionType: 'overview',
        statutoryRef: 'Draft Ref 2026',
        simpleExplanation: {
          en: 'Educational draft text awaiting review.',
          te: 'సమీక్ష కోసం వేచి ఉన్న ముసాయిదా పాఠ్యం.',
        },
        applicability: { en: 'Scheduled Areas', te: 'షెడ్యూల్డ్ ప్రాంతాలు' },
        sourceIds: [sourceId],
      });
    expect(created.status).toBe(201);
    draftId = created.body.data.id;

    // Draft MUST NOT appear publicly
    expect((await request(app).get('/api/v1/legal/articles/test-draft-awareness')).status).toBe(
      404
    );
    const pubSearch = await request(app).get('/api/v1/legal/articles?q=test-draft-awareness');
    expect(pubSearch.body.data).toHaveLength(0);

    // Content manager CANNOT verify or publish
    expect(
      (
        await request(app)
          .post(`/api/v1/legal/articles/${draftId}/verify`)
          .set('Authorization', `Bearer ${contentToken}`)
          .send({ reviewNotes: 'self attempt' })
      ).status
    ).toBe(403);

    // Content manager updates draft -> version 2
    const updated = await request(app)
      .patch(`/api/v1/legal/articles/${draftId}`)
      .set('Authorization', `Bearer ${contentToken}`)
      .send({ changeSummary: 'Added Telugu clarification' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.version).toBe(2);
    expect(updated.body.data.versionHistory.length).toBe(2);
  });

  it('enforces Maker-Checker verify -> publish workflow and blocks author self-verification', async () => {
    // Reviewer submits own draft and tries to self-verify -> BLOCKED 403
    const ownDraft = await request(app)
      .post('/api/v1/legal/articles')
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({
        slug: 'reviewer-own-draft',
        title: { en: 'Reviewer Own Draft' },
        category: 'legal_aid',
        provisionType: 'overview',
        statutoryRef: 'Self Test',
        simpleExplanation: { en: 'Must not be self-verified.' },
        applicability: { en: 'Test' },
        sourceIds: [sourceId],
      });
    expect(ownDraft.status).toBe(201);
    const selfVerify = await request(app)
      .post(`/api/v1/legal/articles/${ownDraft.body.data.id}/verify`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({ reviewNotes: 'Trying self verify' });
    expect(selfVerify.status).toBe(403);
    expect(selfVerify.body.error.code).toBe('SELF_VERIFICATION_BLOCKED');

    // Cannot publish unverified draft -> 400
    const earlyPub = await request(app)
      .post(`/api/v1/legal/articles/${draftId}/publish`)
      .set('Authorization', `Bearer ${reviewerToken}`);
    expect(earlyPub.status).toBe(400);

    // Reviewer verifies content manager's draft -> 200
    await request(app)
      .post(`/api/v1/legal/articles/${draftId}/submit-review`)
      .set('Authorization', `Bearer ${contentToken}`);

    const verified = await request(app)
      .post(`/api/v1/legal/articles/${draftId}/verify`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({ reviewNotes: 'Checked against Legislative Dept text.' });
    expect(verified.status).toBe(200);
    expect(verified.body.data.verification.status).toBe('verified');

    // Reviewer publishes -> now visible publicly!
    const published = await request(app)
      .post(`/api/v1/legal/articles/${draftId}/publish`)
      .set('Authorization', `Bearer ${reviewerToken}`);
    expect(published.status).toBe(200);

    const nowPublic = await request(app).get('/api/v1/legal/articles/test-draft-awareness');
    expect(nowPublic.status).toBe(200);
    expect(nowPublic.body.data.verification.status).toBe('verified');

    const logs = await AuditLog.countDocuments({ resourceType: 'legal_article' });
    expect(logs).toBeGreaterThanOrEqual(4);
  });
});
