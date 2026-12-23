import { describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import {
  DevelopmentProject,
  Grievance,
  LegalArticle,
  Panchayat,
  Permission,
  Role,
  User,
  Ward,
} from '../src/models/index.js';
import { PERMISSIONS, ROLES } from '../src/seeds/rbac.data.js';
import { buildPaginationMeta, parsePagination } from '../src/utils/pagination.js';
import {
  generateLookupToken,
  generateTrackingCode,
  hashValue,
  verifyHashedToken,
} from '../src/utils/trackingCode.js';

const fakeId = () => new mongoose.Types.ObjectId();

describe('Phase 3 — Mongoose Models, Security Serialization & Utilities', () => {
  it('hides passwordHash and refreshTokenHash from User JSON serialization', async () => {
    const user = new User({
      fullName: 'Test Citizen',
      email: 'citizen@example.com',
      passwordHash: 'hashed-secret-value',
      refreshTokenHash: 'hashed-refresh-value',
      roleId: fakeId(),
      panchayatId: fakeId(),
    });
    await expect(user.validate()).resolves.toBeUndefined();
    const json = user.toJSON();
    expect(json.passwordHash).toBeUndefined();
    expect(json.refreshTokenHash).toBeUndefined();
    expect(json.email).toBe('citizen@example.com');
  });

  it('hides lookupTokenHash and contactEmail from Grievance JSON serialization', async () => {
    const grievance = new Grievance({
      trackingCode: 'SLG-2026-123456',
      lookupTokenHash: 'sha256-secret',
      panchayatId: fakeId(),
      wardId: fakeId(),
      category: 'drinking_water',
      title: 'Handpump repair needed near school',
      description: 'The community handpump has been non-functional since Monday.',
      contactEmail: 'private@example.com',
    });
    await expect(grievance.validate()).resolves.toBeUndefined();
    const json = grievance.toJSON();
    expect(json.lookupTokenHash).toBeUndefined();
    expect(json.contactEmail).toBeUndefined();
    expect(json.isOfficialGovtLinked).toBe(false);
    expect(json.status).toBe('submitted');
  });

  it('rejects invalid grievance category and out-of-range wardNumber', async () => {
    const badGrievance = new Grievance({
      trackingCode: 'SLG-2026-654321',
      lookupTokenHash: 'abc',
      panchayatId: fakeId(),
      wardId: fakeId(),
      category: 'invalid_category',
      title: 'Valid title',
      description: 'Valid description with enough length.',
    });
    await expect(badGrievance.validate()).rejects.toThrow();

    const badWard = new Ward({
      panchayatId: fakeId(),
      wardNumber: 0,
      name: { en: 'Invalid Ward' },
    });
    await expect(badWard.validate()).rejects.toThrow();
  });

  it('enforces DevelopmentProject progress range 0..100', async () => {
    const badProj = new DevelopmentProject({
      panchayatId: fakeId(),
      wardId: fakeId(),
      title: { en: 'Road repair' },
      category: 'roads',
      financialYear: '2026-27',
      progressPercent: 150,
    });
    await expect(badProj.validate()).rejects.toThrow();
  });

  it('defaults Panchayat to independent non-official pending verification and LegalArticle disclaimer true', () => {
    const gp = new Panchayat({
      slug: 'salugu',
      name: { en: 'Salugu GP' },
      mandal: { en: 'Paderu' },
      district: { en: 'Alluri Sitharama Raju' },
    });
    expect(gp.isIndependentInitiative).toBe(true);
    expect(gp.officialGovtAffiliation).toBe(false);
    expect(gp.verification.status).toBe('pending_verification');

    const article = new LegalArticle({
      slug: 'pesa-1996',
      title: { en: 'PESA Act 1996' },
      category: 'gram_sabha_powers',
      provisionType: 'statute',
      statutoryRef: 'Central Act 40 of 1996',
      simpleExplanation: { en: 'Overview pending verification.' },
      applicability: { en: 'Fifth Schedule areas.' },
    });
    expect(article.disclaimerRequired).toBe(true);
  });

  it('validates canonical RBAC permissions and 12 system roles', async () => {
    const permKeys = new Set(PERMISSIONS.map((p) => p.key));
    expect(permKeys.size).toBe(PERMISSIONS.length);
    for (const p of PERMISSIONS) {
      await expect(new Permission(p).validate()).resolves.toBeUndefined();
    }
    expect(ROLES).toHaveLength(12);
    for (const r of ROLES) {
      await expect(new Role(r).validate()).resolves.toBeUndefined();
      for (const pk of r.permissions) {
        expect(permKeys.has(pk)).toBe(true);
      }
    }
    const wardRep = ROLES.find((r) => r.key === 'ward_representative');
    expect(wardRep.wardScoped).toBe(true);
  });

  it('parses safe pagination limits and allowlisted sort fields', () => {
    const p = parsePagination({ page: '2', limit: '500', sort: '-wardNumber' }, ['wardNumber']);
    expect(p).toEqual({ page: 2, limit: 100, skip: 100, sort: '-wardNumber' });

    const unsafe = parsePagination({ page: '-1', limit: '0', sort: 'passwordHash' }, ['createdAt']);
    expect(unsafe).toEqual({ page: 1, limit: 20, skip: 0, sort: '-createdAt' });

    expect(buildPaginationMeta(2, 10, 25)).toEqual({
      page: 2,
      limit: 10,
      total: 25,
      totalPages: 3,
    });
  });

  it('generates and timing-safe verifies tracking codes and lookup tokens', () => {
    const code = generateTrackingCode('SLG', new Date('2026-06-01T00:00:00Z'));
    expect(code).toMatch(/^SLG-2026-\d{6}$/);

    const token = generateLookupToken();
    const hashed = hashValue(token);
    expect(verifyHashedToken(token, hashed)).toBe(true);
    expect(verifyHashedToken('wrong-token', hashed)).toBe(false);
  });
});
