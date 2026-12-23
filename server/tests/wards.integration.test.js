import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import {
  Announcement,
  AuditLog,
  DevelopmentProject,
  Grievance,
  Panchayat,
  Permission,
  Representative,
  Role,
  User,
  Ward,
} from '../src/models/index.js';
import { PERMISSIONS, ROLES } from '../src/seeds/rbac.data.js';
import { signAccessToken } from '../src/utils/jwt.js';

let mongod;
let app;
let gp;
let ward1;
let ward2;
let adminToken;
let ward1RepToken;
let citizenToken;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { dbName: 'salugu360_wards_test' });
  await Promise.all([
    Panchayat.init(),
    Permission.init(),
    Role.init(),
    User.init(),
    Ward.init(),
    Representative.init(),
    Grievance.init(),
    DevelopmentProject.init(),
    Announcement.init(),
    AuditLog.init(),
  ]);

  for (const perm of PERMISSIONS) {
    await Permission.updateOne({ key: perm.key }, { $setOnInsert: perm }, { upsert: true });
  }
  for (const role of ROLES) {
    await Role.updateOne({ key: role.key }, { $setOnInsert: role }, { upsert: true });
  }

  gp = await Panchayat.create({
    slug: 'salugu',
    name: { en: 'Salugu GP' },
    mandal: { en: 'Paderu' },
    district: { en: 'ASR' },
  });

  ward1 = await Ward.create({
    panchayatId: gp._id,
    wardNumber: 1,
    name: { en: 'Ward 1 Sample', te: 'వార్డు 1 నమూనా' },
    habitations: ['Habitation A'],
    verification: { status: 'verified', sourceTitle: 'Isolated Test' },
  });

  ward2 = await Ward.create({
    panchayatId: gp._id,
    wardNumber: 2,
    name: { en: 'Ward 2 Sample', te: 'వార్డు 2 నమూనా' },
    habitations: ['Habitation B'],
    verification: { status: 'development_sample' },
  });

  await Representative.create({
    panchayatId: gp._id,
    wardId: ward1._id,
    roleTitle: { en: 'Ward Member', te: 'వార్డు సభ్యుడు' },
    name: 'Sample Representative (Test Only)',
    publicContact: { officeHours: 'Mon-Fri 10am-4pm' },
    isCurrent: true,
    verification: { status: 'development_sample' },
  });

  await Grievance.create({
    trackingCode: 'SLG-2026-100001',
    lookupTokenHash: 'hash',
    panchayatId: gp._id,
    wardId: ward1._id,
    category: 'drinking_water',
    title: 'Sample handpump issue',
    description: 'Isolated test grievance for aggregate count check.',
    contactEmail: 'hidden@example.com',
    status: 'submitted',
  });

  const [adminRole, wardRepRole, citizenRole] = await Promise.all([
    Role.findOne({ key: 'panchayat_admin' }),
    Role.findOne({ key: 'ward_representative' }),
    Role.findOne({ key: 'citizen' }),
  ]);

  const pwHash = await bcrypt.hash('Password123', 10);
  const admin = await User.create({
    fullName: 'Admin',
    email: 'w-admin@example.com',
    passwordHash: pwHash,
    roleId: adminRole._id,
    panchayatId: gp._id,
  });
  const ward1Rep = await User.create({
    fullName: 'Ward 1 Rep',
    email: 'w1-rep@example.com',
    passwordHash: pwHash,
    roleId: wardRepRole._id,
    panchayatId: gp._id,
    assignedWardIds: [ward1._id],
  });
  const citizen = await User.create({
    fullName: 'Citizen',
    email: 'w-cit@example.com',
    passwordHash: pwHash,
    roleId: citizenRole._id,
    panchayatId: gp._id,
  });

  adminToken = signAccessToken({ userId: String(admin._id), roleKey: 'panchayat_admin' });
  ward1RepToken = signAccessToken({ userId: String(ward1Rep._id), roleKey: 'ward_representative' });
  citizenToken = signAccessToken({ userId: String(citizen._id), roleKey: 'citizen' });

  app = createApp();
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Phase 7 — Ward Management APIs & Cross-Ward Security', () => {
  it('lists public wards sorted by wardNumber and hides development samples by default', async () => {
    const defRes = await request(app).get('/api/v1/wards');
    expect(defRes.status).toBe(200);
    expect(defRes.body.data).toHaveLength(1);
    expect(defRes.body.data[0].wardNumber).toBe(1);

    const allRes = await request(app).get('/api/v1/wards?includeSamples=true');
    expect(allRes.status).toBe(200);
    expect(allRes.body.data).toHaveLength(2);
    expect(allRes.body.data[1].wardNumber).toBe(2);
  });

  it('serves Ward detail with aggregate indicators & zero citizen PII', async () => {
    const res = await request(app).get('/api/v1/wards/1');
    expect(res.status).toBe(200);
    expect(res.body.data.representatives).toHaveLength(1);
    expect(res.body.data.indicators.grievancesByStatus.submitted).toBe(1);
    expect(JSON.stringify(res.body)).not.toContain('hidden@example.com');

    expect((await request(app).get('/api/v1/wards/0')).status).toBe(400);
    expect((await request(app).get('/api/v1/wards/99')).status).toBe(404);
  });

  it('blocks unauthenticated and citizen writes & dashboard reads', async () => {
    expect((await request(app).post('/api/v1/wards').send({})).status).toBe(401);
    expect(
      (
        await request(app)
          .post('/api/v1/wards')
          .set('Authorization', `Bearer ${citizenToken}`)
          .send({ wardNumber: 3, name: { en: 'Ward 3' } })
      ).status
    ).toBe(403);
    expect(
      (
        await request(app)
          .get(`/api/v1/wards/${ward1._id}/dashboard`)
          .set('Authorization', `Bearer ${citizenToken}`)
      ).status
    ).toBe(403);
  });

  it('enforces Ward Rep cross-ward isolation and prevents self-verification', async () => {
    // Own ward dashboard & edit allowed
    const ownDash = await request(app)
      .get(`/api/v1/wards/${ward1._id}/dashboard`)
      .set('Authorization', `Bearer ${ward1RepToken}`);
    expect(ownDash.status).toBe(200);
    expect(ownDash.body.data.metrics.openGrievances).toBe(1);

    const ownEdit = await request(app)
      .patch(`/api/v1/wards/${ward1._id}`)
      .set('Authorization', `Bearer ${ward1RepToken}`)
      .send({ infrastructureSummary: { waterPoints: 4 } });
    expect(ownEdit.status).toBe(200);
    expect(ownEdit.body.data.infrastructureSummary.waterPoints).toBe(4);

    // Self-promote verification.status to 'verified' BLOCKED
    const selfVerify = await request(app)
      .patch(`/api/v1/wards/${ward1._id}`)
      .set('Authorization', `Bearer ${ward1RepToken}`)
      .send({ verificationStatus: 'verified' });
    expect(selfVerify.status).toBe(403);

    // Other ward (ward2) BLOCKED on both edit and dashboard
    const otherDash = await request(app)
      .get(`/api/v1/wards/${ward2._id}/dashboard`)
      .set('Authorization', `Bearer ${ward1RepToken}`);
    expect(otherDash.status).toBe(403);
    expect(otherDash.body.error.code).toBe('CROSS_WARD_FORBIDDEN');

    const otherEdit = await request(app)
      .patch(`/api/v1/wards/${ward2._id}`)
      .set('Authorization', `Bearer ${ward1RepToken}`)
      .send({ infrastructureSummary: { streetlights: 10 } });
    expect(otherEdit.status).toBe(403);
    expect(otherEdit.body.error.code).toBe('CROSS_WARD_FORBIDDEN');
  });

  it('allows admin to create new ward, rejects duplicate wardNumber, and logs audits', async () => {
    const created = await request(app)
      .post('/api/v1/wards')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        wardNumber: 3,
        name: { en: 'Ward 3', te: 'వార్డు 3' },
        verificationStatus: 'pending_verification',
      });
    expect(created.status).toBe(201);

    const dup = await request(app)
      .post('/api/v1/wards')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ wardNumber: 3, name: { en: 'Dup Ward 3' } });
    expect(dup.status).toBe(409);

    const auditCount = await AuditLog.countDocuments({ resourceType: 'ward' });
    expect(auditCount).toBeGreaterThanOrEqual(2);
  });
});
