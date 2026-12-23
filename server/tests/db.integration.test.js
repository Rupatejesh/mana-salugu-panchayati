import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import {
  Announcement,
  Grievance,
  Panchayat,
  Permission,
  Role,
  Setting,
  User,
  Ward,
} from '../src/models/index.js';
import { PERMISSIONS, ROLES } from '../src/seeds/rbac.data.js';

let mongod;
let app;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { dbName: 'salugu360_isolated_test' });
  await Promise.all([
    Panchayat.init(),
    Permission.init(),
    Role.init(),
    User.init(),
    Ward.init(),
    Grievance.init(),
    Announcement.init(),
    Setting.init(),
  ]);
  app = createApp();
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Phase 3 — Isolated In-Memory MongoDB Integration Tests', () => {
  it('enforces unique constraints on Panchayat slug, Ward number, and User email', async () => {
    const gp = await Panchayat.create({
      slug: 'salugu',
      name: { en: 'Salugu Gram Panchayat', te: 'సలుగు గ్రామ పంచాయతీ' },
      mandal: { en: 'Paderu' },
      district: { en: 'Alluri Sitharama Raju' },
      pincode: '531024',
      verification: { status: 'pending_verification', reviewNotes: 'Isolated test record' },
    });

    await expect(
      Panchayat.create({
        slug: 'salugu',
        name: { en: 'Duplicate GP' },
        mandal: { en: 'Paderu' },
        district: { en: 'ASR' },
      })
    ).rejects.toThrow();

    await Ward.create({
      panchayatId: gp._id,
      wardNumber: 1,
      name: { en: 'Ward 1 (Sample)' },
      verification: { status: 'development_sample' },
    });

    await expect(
      Ward.create({
        panchayatId: gp._id,
        wardNumber: 1,
        name: { en: 'Duplicate Ward 1' },
      })
    ).rejects.toThrow();

    const citizenRole = await Role.create(ROLES.find((r) => r.key === 'citizen'));
    await User.create({
      fullName: 'Test User',
      email: 'dup@example.com',
      passwordHash: 'bcrypt-placeholder',
      roleId: citizenRole._id,
      panchayatId: gp._id,
    });

    await expect(
      User.create({
        fullName: 'Test User 2',
        email: 'dup@example.com',
        passwordHash: 'bcrypt-placeholder',
        roleId: citizenRole._id,
        panchayatId: gp._id,
      })
    ).rejects.toThrow();
  });

  it('keeps RBAC permission upsert idempotent with zero duplicates', async () => {
    for (const perm of PERMISSIONS) {
      await Permission.updateOne({ key: perm.key }, { $setOnInsert: perm }, { upsert: true });
    }
    const firstCount = await Permission.countDocuments();
    for (const perm of PERMISSIONS) {
      await Permission.updateOne({ key: perm.key }, { $setOnInsert: perm }, { upsert: true });
    }
    const secondCount = await Permission.countDocuments();
    expect(firstCount).toBe(PERMISSIONS.length);
    expect(secondCount).toBe(firstCount);
  });

  it('serves live MongoDB Panchayat profile & verification summary counts', async () => {
    const gpRes = await request(app).get('/api/v1/public/panchayat');
    expect(gpRes.status).toBe(200);
    expect(gpRes.body.data.dataSource).toBe('mongodb');
    expect(gpRes.body.data.slug).toBe('salugu');
    expect(gpRes.body.data.officialGovtAffiliation).toBe(false);

    const summaryRes = await request(app).get('/api/v1/public/verification-summary');
    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.data.dataSource).toBe('mongodb');
    expect(summaryRes.body.data.counts.panchayats.total).toBe(1);
    expect(summaryRes.body.data.counts.wards.byStatus.development_sample).toBe(1);
  });

  it('exposes ONLY isPublic settings and never leaks private keys', async () => {
    const gp = await Panchayat.findOne({ slug: 'salugu' });
    await Setting.create([
      { panchayatId: gp._id, key: 'independent_banner_enabled', value: true, isPublic: true },
      { panchayatId: gp._id, key: 'internal_secret_flag', value: 'TOP_SECRET', isPublic: false },
    ]);

    const res = await request(app).get('/api/v1/public/settings');
    expect(res.status).toBe(200);
    expect(res.body.data.settings.independent_banner_enabled).toBe(true);
    expect(res.body.data.settings.internal_secret_flag).toBeUndefined();
  });

  it('validates announcements query params and filters out samples by default', async () => {
    const gp = await Panchayat.findOne({ slug: 'salugu' });
    await Announcement.create([
      {
        panchayatId: gp._id,
        type: 'notice',
        title: { en: 'Sample notice' },
        body: { en: 'Dev sample body' },
        verification: { status: 'development_sample' },
      },
      {
        panchayatId: gp._id,
        type: 'emergency',
        title: { en: 'Verified alert' },
        body: { en: 'Verified body' },
        verification: { status: 'verified', sourceTitle: 'Official Source' },
      },
    ]);

    const badRes = await request(app).get('/api/v1/public/announcements?type=hacked&limit=999');
    expect(badRes.status).toBe(400);
    expect(badRes.body.error.code).toBe('VALIDATION_ERROR');

    const defaultRes = await request(app).get('/api/v1/public/announcements');
    expect(defaultRes.status).toBe(200);
    expect(defaultRes.body.data).toHaveLength(1);
    expect(defaultRes.body.data[0].title.en).toBe('Verified alert');

    const withSamplesRes = await request(app).get(
      '/api/v1/public/announcements?includeSamples=true'
    );
    expect(withSamplesRes.status).toBe(200);
    expect(withSamplesRes.body.data).toHaveLength(2);
  });

  it('never leaks User passwordHash/refreshTokenHash on DB queries', async () => {
    const doc = await User.findOne({ email: 'dup@example.com' });
    expect(doc.passwordHash).toBeUndefined();
    expect(doc.refreshTokenHash).toBeUndefined();
  });
});
