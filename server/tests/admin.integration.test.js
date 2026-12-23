import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import {
  AuditLog,
  CommunityResource,
  HeritageArticle,
  LegalArticle,
  Panchayat,
  Permission,
  Role,
  Scheme,
  Setting,
  User,
} from '../src/models/index.js';
import { PERMISSIONS, ROLES } from '../src/seeds/rbac.data.js';
import { runCommunitySeed } from '../src/seeds/seedCommunity.js';
import { runHeritageSeed } from '../src/seeds/seedHeritage.js';
import { signAccessToken } from '../src/utils/jwt.js';

let mongod;
let app;
let superToken;
let citizenToken;

describe('Phase 15 — Unified Admin Console, Audit Redaction, CSV Safety & Anthem Controls', () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri(), { dbName: 'salugu360_test_p15' });
    await Promise.all([
      Panchayat.init(),
      Permission.init(),
      Role.init(),
      User.init(),
      Setting.init(),
      AuditLog.init(),
      LegalArticle.init(),
      Scheme.init(),
      CommunityResource.init(),
      HeritageArticle.init(),
    ]);

    const gp = await Panchayat.create({
      slug: 'salugu',
      name: { en: 'Salugu GP', te: 'సలుగు' },
      mandal: { en: 'Paderu', te: 'పాడేరు' },
      district: { en: 'ASR', te: 'ASR' },
    });
    for (const p of PERMISSIONS) {
      await Permission.updateOne({ key: p.key }, { $setOnInsert: p }, { upsert: true });
    }
    for (const r of ROLES) {
      await Role.updateOne({ key: r.key }, { $setOnInsert: r }, { upsert: true });
    }
    await runCommunitySeed();
    await runHeritageSeed();

    const superRole = await Role.findOne({ key: 'super_admin' });
    const citRole = await Role.findOne({ key: 'citizen' });
    const hash = await bcrypt.hash('StrongPass@123!', 10);

    const sa = await User.create({
      panchayatId: gp._id,
      fullName: 'Super Admin',
      email: 'sa.p15@example.com',
      passwordHash: hash,
      roleId: superRole._id,
      status: 'active',
    });
    const cit = await User.create({
      panchayatId: gp._id,
      fullName: 'Citizen User',
      email: 'cit.p15@example.com',
      passwordHash: hash,
      roleId: citRole._id,
      status: 'active',
    });

    superToken = signAccessToken({ userId: String(sa._id), roleKey: 'super_admin' });
    citizenToken = signAccessToken({ userId: String(cit._id), roleKey: 'citizen' });
    app = createApp();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it('rejects unauthenticated & citizen access to all admin routes (401/403)', async () => {
    expect((await request(app).get('/api/v1/admin/overview')).status).toBe(401);
    expect(
      (
        await request(app)
          .get('/api/v1/admin/overview')
          .set('Authorization', `Bearer ${citizenToken}`)
      ).status
    ).toBe(403);
    expect(
      (
        await request(app)
          .get('/api/v1/admin/audit-logs')
          .set('Authorization', `Bearer ${citizenToken}`)
      ).status
    ).toBe(403);
    expect(
      (
        await request(app)
          .patch('/api/v1/admin/anthem')
          .set('Authorization', `Bearer ${citizenToken}`)
          .send({ audioConfigured: false, title: { en: 'Hack' } })
      ).status
    ).toBe(403);
  });

  it('returns real overview counts with null financial reconciled total (never fake ₹0)', async () => {
    const res = await request(app)
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${superToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.counts.community.resources).toBe(21);
    expect(res.body.data.counts.heritage.articles).toBe(10);
    expect(res.body.data.counts.development.reconciledTotalPaise).toBeNull();
    expect(res.body.data.anthemConfigured).toBe(false);
    expect(res.body.data.pendingVerificationTotal).toBe(31);
  });

  it('returns unified verification queue with separate verification, editorial & consent statuses', async () => {
    const res = await request(app)
      .get('/api/v1/admin/verification-queue?module=heritage')
      .set('Authorization', `Bearer ${superToken}`);
    expect(res.status).toBe(200);
    expect(res.body.meta.makerCheckerEnforced).toBe(true);
    expect(res.body.data.length).toBe(10);
    expect(res.body.data[0]).toHaveProperty('verificationStatus');
    expect(res.body.data[0]).toHaveProperty('editorialStatus');
    expect(res.body.data[0]).toHaveProperty('culturalConsentStatus');
  });

  it('enforces read-only audit logs and neutralizes CSV formula injection', async () => {
    await AuditLog.create({
      actorRole: 'super_admin',
      action: '=cmd|"/C calc"!A0',
      resourceType: 'setting',
      afterDiff: { safe: true },
    });

    const listRes = await request(app)
      .get('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${superToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data[0]).not.toHaveProperty('passwordHash');
    expect(listRes.body.data[0]).not.toHaveProperty('ipHash');

    // Audit logs cannot be deleted or modified
    expect((await request(app).delete('/api/v1/admin/audit-logs')).status).toBe(404);

    const csvRes = await request(app)
      .get('/api/v1/admin/audit-logs/export')
      .set('Authorization', `Bearer ${superToken}`);
    expect(csvRes.status).toBe(200);
    expect(csvRes.text).toContain('"\'=cmd|');
  });

  it('locks anthem autoplay to false, requires rights confirmation, and blocks SSRF URLs', async () => {
    const noRights = await request(app)
      .patch('/api/v1/admin/anthem')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        audioConfigured: true,
        title: { en: 'Mana Salugu' },
        audioUrl: '/audio/anthem.mp3',
        rightsConfirmed: false,
      });
    expect(noRights.status).toBe(400);
    expect(noRights.body.error.code).toBe('RIGHTS_CONFIRMATION_REQUIRED');

    const ssrf = await request(app)
      .patch('/api/v1/admin/anthem')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        audioConfigured: true,
        title: { en: 'Mana Salugu' },
        audioUrl: 'https://169.254.169.254/secret.mp3',
        rightsConfirmed: true,
      });
    expect(ssrf.status).toBe(400);
    expect(ssrf.body.error.code).toBe('UNSAFE_AUDIO_URL');

    const ok = await request(app)
      .patch('/api/v1/admin/anthem')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        audioConfigured: false,
        title: { en: 'Mana Salugu — Official Anthem', te: 'మన సలుగు — అధికారిక గీతం' },
        publicationStatus: 'draft',
        rightsConfirmed: false,
      });
    expect(ok.status).toBe(200);
    expect(ok.body.data.autoplayAllowed).toBe(false);

    const intro = await request(app)
      .patch('/api/v1/admin/settings/launch-intro')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ enabled: true });
    expect(intro.status).toBe(200);
    expect(intro.body.data.enabled).toBe(true);
  });
});
