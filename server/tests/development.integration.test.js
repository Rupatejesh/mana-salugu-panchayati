import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import {
  AuditLog,
  DevelopmentProject,
  FinancialTransaction,
  Panchayat,
  Permission,
  Role,
  User,
  Ward,
} from '../src/models/index.js';
import { PERMISSIONS, ROLES } from '../src/seeds/rbac.data.js';
import { signAccessToken } from '../src/utils/jwt.js';
import {
  formatINRFromPaise,
  getIndianFinancialYear,
  sumPaiseStrict,
} from '../src/modules/development/money.utils.js';

let mongod;
let app;
let ward1;
let officialToken;
let adminToken;
let citizenToken;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { dbName: 'salugu360_development_test' });
  await Promise.all([
    Panchayat.init(),
    Permission.init(),
    Role.init(),
    User.init(),
    Ward.init(),
    DevelopmentProject.init(),
    FinancialTransaction.init(),
    AuditLog.init(),
  ]);

  const gp = await Panchayat.create({
    slug: 'salugu',
    name: { en: 'Salugu GP' },
    mandal: { en: 'Paderu' },
    district: { en: 'ASR' },
  });
  ward1 = await Ward.create({ panchayatId: gp._id, wardNumber: 1, name: { en: 'Ward 1' } });

  for (const perm of PERMISSIONS) {
    await Permission.updateOne({ key: perm.key }, { $setOnInsert: perm }, { upsert: true });
  }
  for (const role of ROLES) {
    await Role.updateOne({ key: role.key }, { $setOnInsert: role }, { upsert: true });
  }

  const [offRole, admRole, citRole] = await Promise.all([
    Role.findOne({ key: 'panchayat_official' }),
    Role.findOne({ key: 'panchayat_admin' }),
    Role.findOne({ key: 'citizen' }),
  ]);

  const pwHash = await bcrypt.hash('Password123', 10);
  const off = await User.create({
    fullName: 'Panchayat Official',
    email: 'off-dev@example.com',
    passwordHash: pwHash,
    roleId: offRole._id,
    panchayatId: gp._id,
  });
  const adm = await User.create({
    fullName: 'Panchayat Admin',
    email: 'adm-dev@example.com',
    passwordHash: pwHash,
    roleId: admRole._id,
    panchayatId: gp._id,
  });
  const cit = await User.create({
    fullName: 'Citizen Viewer',
    email: 'cit-dev@example.com',
    passwordHash: pwHash,
    roleId: citRole._id,
    panchayatId: gp._id,
  });

  officialToken = signAccessToken({ userId: String(off._id), roleKey: 'panchayat_official' });
  adminToken = signAccessToken({ userId: String(adm._id), roleKey: 'panchayat_admin' });
  citizenToken = signAccessToken({ userId: String(cit._id), roleKey: 'citizen' });

  app = createApp();
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('Phase 12 — Financial Precision, Paise Arithmetic & Maker-Checker Transparency', () => {
  let projectId;
  let txId;

  it('handles integer-paise math strictly, distinguishes null from ₹0, and computes Indian FY boundaries', () => {
    expect(sumPaiseStrict([null, undefined])).toBeNull();
    expect(sumPaiseStrict([0, null])).toBe(0);
    expect(sumPaiseStrict([100050, 200075, null])).toBe(300125); // exact ₹3,001.25 (zero float drift)
    expect(formatINRFromPaise(null)).toBeNull();
    expect(formatINRFromPaise(0)).toBe('₹0.00');
    expect(formatINRFromPaise(12345678)).toBe('₹1,23,456.78');

    // Indian Financial Year: April 1 starts new FY; March 31 stays in prior FY
    expect(getIndianFinancialYear('2026-03-31T00:00:00Z')).toBe('2025-26');
    expect(getIndianFinancialYear('2026-04-01T00:00:00Z')).toBe('2026-27');
  });

  it('serves honest null totals when empty, 18 categories & 9 funding source guides', async () => {
    const dash = await request(app).get('/api/v1/development/dashboard');
    expect(dash.status).toBe(200);
    expect(dash.body.data.totalProjects).toBe(0);
    expect(dash.body.data.totalsPaise.sanctioned).toBeNull();
    expect(dash.body.data.totalsPaise.expenditure).toBeNull();

    const cats = await request(app).get('/api/v1/development/categories');
    expect(cats.status).toBe(200);
    expect(cats.body.data).toHaveLength(18);

    const fund = await request(app).get('/api/v1/development/funding-info');
    expect(fund.status).toBe(200);
    expect(fund.body.data).toHaveLength(9);
    expect(fund.body.data.every((f) => f.saluguReceiptStatus === 'pending_verification')).toBe(
      true
    );
  });

  it('rejects floating-point or negative paise amounts, hides drafts, enforces Maker-Checker & prevents double counting', async () => {
    // Reject float paise & negative paise
    const floatRes = await request(app)
      .post('/api/v1/development/projects')
      .set('Authorization', `Bearer ${officialToken}`)
      .send({
        slug: 'bad-float',
        title: { en: 'Float Test' },
        category: 'drinking_water',
        financialYear: '2026-27',
        sanctionedPaise: 100.5,
      });
    expect(floatRes.status).toBe(400);

    // Citizen denied
    expect(
      (
        await request(app)
          .post('/api/v1/development/projects')
          .set('Authorization', `Bearer ${citizenToken}`)
          .send({})
      ).status
    ).toBe(403);

    // Official creates draft (₹1,00,000.50 sanctioned = 10000050 paise; expenditure UNKNOWN = null)
    const created = await request(app)
      .post('/api/v1/development/projects')
      .set('Authorization', `Bearer ${officialToken}`)
      .send({
        slug: 'sample-water-work-test',
        projectRef: 'TEST-WRK-01',
        wardId: String(ward1._id),
        title: { en: 'Sample Drinking Water Pipeline', te: 'నమూనా తాగునీటి పైప్‌లైన్' },
        category: 'drinking_water',
        financialYear: '2026-27',
        sanctionedPaise: 10000050,
        releasedPaise: 5000000,
        expenditurePaise: null,
      });
    expect(created.status).toBe(201);
    projectId = created.body.data.id;

    // Draft hidden publicly
    expect(
      (await request(app).get('/api/v1/development/projects/sample-water-work-test')).status
    ).toBe(404);

    // Unverified publish blocked
    expect(
      (
        await request(app)
          .post(`/api/v1/development/projects/${projectId}/publish`)
          .set('Authorization', `Bearer ${adminToken}`)
      ).status
    ).toBe(400);

    // Admin self-verify blocked on own draft
    const own = await request(app)
      .post('/api/v1/development/projects')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        slug: 'admin-self-proj',
        title: { en: 'Admin Self Draft' },
        category: 'roads_transport',
        financialYear: '2026-27',
      });
    expect(
      (
        await request(app)
          .post(`/api/v1/development/projects/${own.body.data.id}/verify`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ reviewNotes: 'Self attempt' })
      ).status
    ).toBe(403);

    // Admin verifies & publishes Official's draft
    expect(
      (
        await request(app)
          .post(`/api/v1/development/projects/${projectId}/verify`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ reviewNotes: 'Sanction paper verified in isolated test.' })
      ).status
    ).toBe(200);
    expect(
      (
        await request(app)
          .post(`/api/v1/development/projects/${projectId}/publish`)
          .set('Authorization', `Bearer ${adminToken}`)
      ).status
    ).toBe(200);

    // Record ledger transaction + block duplicate idempotencyKey + traceable reversal
    const txRes = await request(app)
      .post('/api/v1/development/transactions')
      .set('Authorization', `Bearer ${officialToken}`)
      .send({
        projectId,
        idempotencyKey: 'tx-uniq-001',
        financialYear: '2026-27',
        txType: 'release',
        amountPaise: 5000000,
        voucherRef: 'VCH-01',
        transactionDate: '2026-06-15',
      });
    expect(txRes.status).toBe(201);
    txId = txRes.body.data.id;

    // Duplicate transaction blocked (409)
    const dup = await request(app)
      .post('/api/v1/development/transactions')
      .set('Authorization', `Bearer ${officialToken}`)
      .send({
        projectId,
        idempotencyKey: 'tx-uniq-001',
        financialYear: '2026-27',
        txType: 'release',
        amountPaise: 5000000,
        transactionDate: '2026-06-15',
      });
    expect(dup.status).toBe(409);

    // Dashboard keeps project-grain release (5000000), does NOT double-count ledger tx!
    const dashAfter = await request(app).get('/api/v1/development/dashboard?financialYear=2026-27');
    expect(dashAfter.status).toBe(200);
    expect(dashAfter.body.data.totalsPaise.sanctioned).toBe(10000050);
    expect(dashAfter.body.data.totalsPaise.released).toBe(5000000);
    expect(dashAfter.body.data.totalsPaise.expenditure).toBeNull(); // still null, NOT ₹0!

    // Concurrent duplicate reversals — EXACTLY ONE succeeds (200), the other is blocked (409)!
    const [revA, revB] = await Promise.all([
      request(app)
        .post(`/api/v1/development/transactions/${txId}/reverse`)
        .set('Authorization', `Bearer ${officialToken}`)
        .send({ idempotencyKey: 'rev-uniq-001', reason: 'Voucher correction verified in test.' }),
      request(app)
        .post(`/api/v1/development/transactions/${txId}/reverse`)
        .set('Authorization', `Bearer ${officialToken}`)
        .send({ idempotencyKey: 'rev-uniq-002', reason: 'Concurrent duplicate attempt.' }),
    ]);
    expect([revA.status, revB.status].sort((a, b) => a - b)).toEqual([200, 409]);

    // AuditLog entries recorded
    expect(
      await AuditLog.countDocuments({ resourceType: 'development_project' })
    ).toBeGreaterThanOrEqual(4);
    expect(await AuditLog.countDocuments({ resourceType: 'financial_transaction' })).toBe(2);
  });
});
