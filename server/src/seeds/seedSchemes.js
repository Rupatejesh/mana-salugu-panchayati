/**
 * Safe, idempotent seed script for Schemes (18 categories) & Citizen Services (15 official portals).
 * Uses $setOnInsert only — NEVER deletes or overwrites curated editorial edits!
 *
 * Run via: npm --prefix server run seed:schemes
 */
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { logger } from '../config/logger.js';
import { CitizenService, Panchayat, Scheme } from '../models/index.js';
import { SCHEMES_SEED } from './schemes.data.js';
import { CITIZEN_SERVICES_SEED } from './citizenServices.data.js';

export async function runSchemesSeed() {
  const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
  if (!gp) {
    throw new Error('Salugu GP root record missing. Run `npm --prefix server run seed` first.');
  }

  let schemesInserted = 0;
  for (const s of SCHEMES_SEED) {
    const res = await Scheme.updateOne(
      { slug: s.slug },
      {
        $setOnInsert: {
          ...s,
          panchayatId: gp._id,
          editorialStatus: 'published',
          version: 1,
          versionHistory: [
            {
              version: 1,
              summary:
                'Initial Phase 11 seed (official portals linked; amounts/deadlines pending verification).',
              editorialStatus: 'published',
              updatedAt: new Date(),
            },
          ],
          verification: {
            status: 'pending_verification',
            sourceUrl: s.officialUrl,
            reviewNotes:
              'Verify current benefit amounts, income limits, and open deadlines directly on official portal before marking verified.',
            lastVerifiedDate: null,
          },
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) schemesInserted += 1;
  }

  let servicesInserted = 0;
  for (const svc of CITIZEN_SERVICES_SEED) {
    const res = await CitizenService.updateOne(
      { slug: svc.slug },
      {
        $setOnInsert: {
          ...svc,
          panchayatId: gp._id,
          editorialStatus: 'published',
          verification: {
            status: 'verified',
            sourceUrl: svc.officialUrl,
            reviewNotes: 'Official .gov.in / .nic.in / apssdc.in portal verified via search.',
            lastVerifiedDate: new Date('2026-12-22'),
          },
        },
      },
      { upsert: true }
    );
    if (res.upsertedCount > 0) servicesInserted += 1;
  }

  return {
    schemesTotal: SCHEMES_SEED.length,
    schemesInserted,
    servicesTotal: CITIZEN_SERVICES_SEED.length,
    servicesInserted,
  };
}

const isDirectRun =
  process.argv[1] &&
  mongoose.version &&
  process.argv[1].replace(/\\/g, '/').endsWith('seedSchemes.js');

if (isDirectRun) {
  connectDatabase()
    .then(async (status) => {
      if (!status.connected) {
        logger.error({ reason: status.reason }, 'Cannot run schemes seed: DB not connected');
        process.exit(1);
      }
      const summary = await runSchemesSeed();
      logger.info(summary, 'Schemes & Citizen Services seed completed idempotently');
      await disconnectDatabase();
      process.exit(0);
    })
    .catch((err) => {
      logger.error({ err: err.message }, 'Schemes seed failed');
      process.exit(1);
    });
}
