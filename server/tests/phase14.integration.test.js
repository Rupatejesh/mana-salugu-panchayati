import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import bcrypt from 'bcryptjs';
import { signAccessToken } from '../src/utils/jwt.js';
import { runCommunitySeed } from '../src/seeds/seedCommunity.js';
import { runHeritageSeed } from '../src/seeds/seedHeritage.js';
import { PERMISSIONS, ROLES } from '../src/seeds/rbac.data.js';
import {
  AuditLog,
  CommunityResource,
  DevelopmentProject,
  FinancialTransaction,
  GeographicFeature,
  HeritageArticle,
  MediaAsset,
  Panchayat,
  Permission,
  Role,
  User,
} from '../src/models/index.js';
import {
  isSafeExternalHttpsUrl,
  validateUploadCandidate,
} from '../src/modules/media/mediaSecurity.js';
import { reverseTransaction } from '../src/modules/development/development.service.js';

let mongod;
let app;
let editorToken;
let verifierToken;
let editorUser;

const PNG_MAGIC_B64 = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).toString(
  'base64'
);
const FAKE_MAGIC_B64 = Buffer.from('<html><script>alert(1)</script></html>').toString('base64');

describe('Phase 14 — Heritage, Media Security, GIS, Sickle Cell Fix & Reversal Rollback', () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri(), { dbName: 'salugu360_test_p14' });
    await Promise.all([
      Panchayat.init(),
      Permission.init(),
      Role.init(),
      User.init(),
      AuditLog.init(),
      CommunityResource.init(),
      HeritageArticle.init(),
      DevelopmentProject.init(),
      FinancialTransaction.init(),
      GeographicFeature.init(),
    ]);
    const gp = await Panchayat.create({
      slug: 'salugu',
      name: { en: 'Salugu Gram Panchayat', te: 'సలుగు గ్రామ పంచాయతీ' },
      mandal: { en: 'Paderu', te: 'పాడేరు' },
      district: { en: 'Alluri Sitharama Raju', te: 'అల్లూరి సీతారామరాజు' },
    });
    for (const p of PERMISSIONS) {
      await Permission.updateOne({ key: p.key }, { $setOnInsert: p }, { upsert: true });
    }
    for (const r of ROLES) {
      await Role.updateOne({ key: r.key }, { $setOnInsert: r }, { upsert: true });
    }
    await runCommunitySeed();
    await runHeritageSeed();
    app = createApp();

    const contentRole = await Role.findOne({ key: 'content_manager' });
    const adminRole = await Role.findOne({ key: 'panchayat_admin' });
    const hash = await bcrypt.hash('TestPassword@123!', 10);

    editorUser = await User.create({
      panchayatId: gp._id,
      fullName: 'Heritage Editor',
      email: 'editor.p14@example.com',
      passwordHash: hash,
      roleId: contentRole._id,
      status: 'active',
    });
    const verifier = await User.create({
      panchayatId: gp._id,
      fullName: 'Independent Verifier',
      email: 'verifier.p14@example.com',
      passwordHash: hash,
      roleId: adminRole._id,
      status: 'active',
    });

    editorToken = signAccessToken({ userId: String(editorUser._id), roleKey: contentRole.key });
    verifierToken = signAccessToken({ userId: String(verifier._id), roleKey: adminRole.key });
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it('corrects Sickle Cell Disease copy to include HbSS, HbSC, and HbS/beta-thalassemia while remaining pending_verification', async () => {
    const doc = await CommunityResource.findOne({ slug: 'sickle-cell-awareness-mission' }).lean();
    expect(doc.verification.status).toBe('pending_verification');
    const enText = doc.highlights.map((h) => h.en).join(' ');
    expect(enText).toContain('HbAS');
    expect(enText).toContain('HbSS');
    expect(enText).toContain('HbSC');
    expect(enText).toContain('HbS/beta-thalassemia');
  });

  it('rolls back original FinancialTransaction status if reversal creation fails midway', async () => {
    const gp = await Panchayat.findOne({ slug: 'salugu' }).lean();
    const project = await DevelopmentProject.create({
      panchayatId: gp._id,
      slug: 'rollback-test-road',
      category: 'roads_transport',
      financialYear: '2026-27',
      title: { en: 'Rollback Test Project', te: '' },
      editorialStatus: 'draft',
    });
    const tx = await FinancialTransaction.create({
      panchayatId: gp._id,
      projectId: project._id,
      idempotencyKey: 'tx-rollback-orig-1',
      financialYear: '2026-27',
      txType: 'expenditure',
      amountPaise: 50000,
      transactionDate: new Date(),
      description: 'Test expenditure',
      editorialStatus: 'published',
      createdBy: editorUser._id,
    });

    const spy = vi
      .spyOn(FinancialTransaction, 'create')
      .mockRejectedValueOnce(new Error('Simulated mid-write failure'));

    await expect(
      reverseTransaction(
        tx._id,
        { idempotencyKey: 'tx-rollback-rev-1', reason: 'Testing rollback' },
        { user: { id: editorUser._id, role: { key: 'panchayat_admin' } }, req: {} }
      )
    ).rejects.toThrow('Simulated mid-write failure');
    spy.mockRestore();

    const reloaded = await FinancialTransaction.findById(tx._id).lean();
    expect(reloaded.editorialStatus).toBe('published');
    const revCount = await FinancialTransaction.countDocuments({ reversalOfId: tx._id });
    expect(revCount).toBe(0);
  });

  it('seeds heritage awareness idempotently without duplicating records', async () => {
    const second = await runHeritageSeed();
    expect(second.inserted).toBe(0);
    const total = await HeritageArticle.countDocuments();
    expect(total).toBe(10);
  });

  it('returns honest empty anthem slot and honest empty events/GIS summary', async () => {
    const [anthem, events, gis] = await Promise.all([
      request(app).get('/api/v1/heritage/anthem'),
      request(app).get('/api/v1/heritage/events'),
      request(app).get('/api/v1/gis/summary'),
    ]);
    expect(anthem.body.data.audioConfigured).toBe(false);
    expect(anthem.body.data.autoplayAllowed).toBe(false);
    expect(events.body.data).toEqual([]);
    expect(gis.body.data.ki01Pending).toBe(true);
    expect(gis.body.data.hasVerifiedSaluguBoundary).toBe(false);
  });

  it('blocks minor content without guardianConsentRef, blocks self-verification, and hides withdrawn records', async () => {
    const minorFail = await request(app)
      .post('/api/v1/heritage/articles')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({
        slug: 'minor-oral-story',
        recordType: 'oral_history',
        category: 'interviews',
        title: { en: 'Minor Story' },
        summary: { en: 'Oral story involving a minor contributor.' },
        involvesMinor: true,
      });
    expect(minorFail.status).toBe(400);
    expect(minorFail.body.error.code).toBe('GUARDIAN_CONSENT_REQUIRED');

    const created = await request(app)
      .post('/api/v1/heritage/articles')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({
        slug: 'elder-consent-story',
        recordType: 'oral_history',
        category: 'interviews',
        title: { en: 'Elder Memory Test' },
        summary: { en: 'Consent-gated elder recording metadata.' },
        culturalConsentStatus: 'obtained',
        consentRecordRef: 'CONSENT-TEST-01',
      });
    expect(created.status).toBe(201);
    const id = created.body.data.id;

    // Verifier verifies & publishes
    const ver = await request(app)
      .post(`/api/v1/heritage/articles/${id}/verify`)
      .set('Authorization', `Bearer ${verifierToken}`)
      .send({ reviewNotes: 'Verified mock consent record for automated test.' });
    expect(ver.status).toBe(200);

    const pub = await request(app)
      .post(`/api/v1/heritage/articles/${id}/publish`)
      .set('Authorization', `Bearer ${verifierToken}`);
    expect(pub.status).toBe(200);

    // Self-verify blocked when verifier creates & tries to verify own draft
    const own = await request(app)
      .post('/api/v1/heritage/articles')
      .set('Authorization', `Bearer ${verifierToken}`)
      .send({
        slug: 'self-verify-heritage',
        recordType: 'heritage',
        category: 'test',
        title: { en: 'Self Verify Test' },
        summary: { en: 'Should block self verification.' },
      });
    const selfCheck = await request(app)
      .post(`/api/v1/heritage/articles/${own.body.data.id}/verify`)
      .set('Authorization', `Bearer ${verifierToken}`)
      .send({ reviewNotes: 'Trying to self verify.' });
    expect(selfCheck.status).toBe(403);
    expect(selfCheck.body.error.code).toBe('SELF_VERIFICATION_BLOCKED');

    // Withdrawal immediately hides article from public GET
    const wd = await request(app)
      .post(`/api/v1/heritage/articles/${id}/withdraw`)
      .set('Authorization', `Bearer ${verifierToken}`)
      .send({ reason: 'Contributor requested removal.' });
    expect(wd.status).toBe(200);

    const after = await request(app).get('/api/v1/heritage/articles/elder-consent-story');
    expect(after.status).toBe(404);
  });

  it('rejects SVG XSS, executables, path traversal, magic-byte mismatch, oversized files & SSRF URLs', async () => {
    expect(
      validateUploadCandidate({
        filename: 'evil.svg',
        mimeType: 'image/svg+xml',
        sizeBytes: 100,
        headerBytesBase64: FAKE_MAGIC_B64,
      }).ok
    ).toBe(false);

    expect(
      validateUploadCandidate({
        filename: '../etc/passwd.png',
        mimeType: 'image/png',
        sizeBytes: 100,
        headerBytesBase64: PNG_MAGIC_B64,
      }).code
    ).toBe('UNSAFE_FILENAME');

    expect(
      validateUploadCandidate({
        filename: 'spoof.png',
        mimeType: 'image/png',
        sizeBytes: 100,
        headerBytesBase64: FAKE_MAGIC_B64,
      }).code
    ).toBe('MAGIC_BYTE_MISMATCH');

    expect(
      validateUploadCandidate({
        filename: 'huge.png',
        mimeType: 'image/png',
        sizeBytes: 10 * 1024 * 1024,
        headerBytesBase64: PNG_MAGIC_B64,
      }).code
    ).toBe('INVALID_FILE_SIZE');

    expect(isSafeExternalHttpsUrl('http://127.0.0.1/secret')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://169.254.169.254/latest/meta-data')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://10.0.0.5/internal.png')).toBe(false);
    expect(isSafeExternalHttpsUrl('https://commons.wikimedia.org/wiki/File:Test.jpg')).toBe(true);

    // Valid PNG passes via authenticated API & returns UUID key
    const okRes = await request(app)
      .post('/api/v1/media/validate-upload')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({
        filename: 'coffee-hills.png',
        mimeType: 'image/png',
        sizeBytes: 2048,
        headerBytesBase64: PNG_MAGIC_B64,
      });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.storageKey).toMatch(/^image\/[0-9a-f-]+\.png$/);
    expect(okRes.body.data.exifStrippedRequired).toBe(true);

    // Asset creation with SSRF URL is rejected
    const ssrfRes = await request(app)
      .post('/api/v1/media/assets')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({
        filename: 'ok.png',
        mimeType: 'image/png',
        sizeBytes: 2048,
        headerBytesBase64: PNG_MAGIC_B64,
        publicUrl: 'https://192.168.1.10/private.png',
        caption: { en: 'SSRF Test' },
        photographer: 'Tester',
        license: 'CC-BY-4.0',
      });
    expect(ssrfRes.status).toBe(400);
    expect(ssrfRes.body.error.code).toBe('UNSAFE_MEDIA_URL');

    expect(await MediaAsset.countDocuments()).toBe(0);
  });

  it('rejects invalid GeoJSON coordinates/polygons and hides sensitive features publicly', async () => {
    // Out-of-range latitude (swapped lat/lng!)
    const badPoint = await request(app)
      .post('/api/v1/gis/features')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({
        slug: 'bad-coord-point',
        featureType: 'community_hall',
        name: { en: 'Bad Point' },
        geometry: { type: 'Point', coordinates: [18.08, 120.5] },
        sourceReference: 'Test',
      });
    expect(badPoint.status).toBe(400);

    // Unclosed polygon ring
    const badPoly = await request(app)
      .post('/api/v1/gis/features')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({
        slug: 'unclosed-poly',
        featureType: 'gp_boundary',
        name: { en: 'Bad Poly' },
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [82.6, 18.0],
              [82.7, 18.0],
              [82.7, 18.1],
              [82.6, 18.1],
            ],
          ],
        },
        sourceReference: 'Test',
      });
    expect(badPoly.status).toBe(400);

    // Valid sensitive feature is accepted as draft, but even if published, hidden from public GET
    const gp = await Panchayat.findOne({ slug: 'salugu' }).lean();
    await GeographicFeature.create({
      panchayatId: gp._id,
      slug: 'private-household-never-public',
      featureType: 'habitation',
      name: { en: 'Private Sensitive Test' },
      geometry: { type: 'Point', coordinates: [82.65, 18.08] },
      sourceReference: 'Private test',
      isSensitive: true,
      publicVisibility: true,
      editorialStatus: 'published',
    });

    const pub = await request(app).get('/api/v1/gis/features');
    expect(pub.status).toBe(200);
    expect(pub.body.data).toEqual([]);
  });
});
