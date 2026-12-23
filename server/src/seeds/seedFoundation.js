import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { logger } from '../config/logger.js';
import {
  Announcement,
  LegalSource,
  Panchayat,
  Permission,
  Role,
  Setting,
  Ward,
} from '../models/index.js';
import { PERMISSIONS, ROLES } from './rbac.data.js';

const includeSamples = process.argv.includes('--with-samples');

/**
 * Safe, idempotent foundation seed.
 * Uses $setOnInsert ONLY — NEVER deletes or overwrites existing records.
 * Zero fabricated population totals, representative names, or official endorsements.
 */
async function seedFoundation() {
  const result = await connectDatabase();
  if (!result.connected) {
    logger.error('Cannot run foundation seed: MongoDB is not connected.');
    process.exitCode = 1;
    return;
  }

  try {
    // 1. Permissions
    let permInserted = 0;
    for (const perm of PERMISSIONS) {
      const res = await Permission.updateOne(
        { key: perm.key },
        { $setOnInsert: perm },
        { upsert: true }
      );
      if (res.upsertedCount) permInserted += 1;
    }

    // 2. Roles
    let roleInserted = 0;
    for (const role of ROLES) {
      const res = await Role.updateOne({ key: role.key }, { $setOnInsert: role }, { upsert: true });
      if (res.upsertedCount) roleInserted += 1;
    }

    // 3. Root Salugu GP document (clearly labeled pending verification — NO fake stats!)
    const panchayatRes = await Panchayat.updateOne(
      { slug: 'salugu' },
      {
        $setOnInsert: {
          slug: 'salugu',
          name: { en: 'Salugu Gram Panchayat', te: 'సలుగు గ్రామ పంచాయతీ' },
          tagline: {
            en: 'Every Home. Every Voice. Every Ward.',
            te: 'ప్రతి ఇల్లు. ప్రతి స్వరం. ప్రతి వార్డు.',
          },
          secondaryTagline: {
            en: 'Connecting Communities. Protecting Rights. Transforming Governance.',
            te: 'సమాజాలను కలుపుతూ. హక్కులను కాపాడుతూ. పాలనను మారుస్తూ.',
          },
          lgdCode: null,
          mandal: {
            en: 'Paderu (pending verification)',
            te: 'పాడేరు (ధృవీకరణ పెండింగ్)',
          },
          district: { en: 'Alluri Sitharama Raju', te: 'అల్లూరి సీతారామరాజు' },
          state: { en: 'Andhra Pradesh', te: 'ఆంధ్రప్రదేశ్' },
          pincode: '531024',
          declaredWardCount: null,
          isIndependentInitiative: true,
          officialGovtAffiliation: false,
          demographics: {
            totalPopulation: null,
            totalHouseholds: null,
            stPopulation: null,
            literacyRate: null,
            censusYear: null,
            note: {
              en: 'Pending official verification of GP-wide Census totals across all constituent villages.',
              te: 'అన్ని అనుబంధ గ్రామాల జనాభా లెక్కల అధికారిక ధృవీకరణ పెండింగ్‌లో ఉంది.',
            },
          },
          verification: {
            status: 'pending_verification',
            reviewNotes:
              'Verify GP LGD code (preliminary 212197), Mandal, ward count (18 vs ~17 habitations), and GP-wide demographics against lgdirectory.gov.in and egramswaraj.gov.in.',
          },
        },
      },
      { upsert: true }
    );

    const panchayat = await Panchayat.findOne({ slug: 'salugu' }).lean();

    // 4. Safe baseline feature settings
    const defaultSettings = [
      {
        panchayatId: panchayat._id,
        key: 'independent_banner_enabled',
        value: true,
        isPublic: true,
        description: 'Display independent non-official initiative notice in top header.',
      },
      {
        panchayatId: panchayat._id,
        key: 'ai_assistant_enabled',
        value: false,
        isPublic: true,
        description: 'Salugu AI Sahayak toggle (disabled until V3 billing & KB verification).',
      },
      {
        panchayatId: panchayat._id,
        key: 'guest_grievance_enabled',
        value: true,
        isPublic: true,
        description: 'Allow citizens to submit grievances without login using tracking code + PIN.',
      },
    ];

    let settingInserted = 0;
    for (const setting of defaultSettings) {
      const res = await Setting.updateOne(
        { panchayatId: setting.panchayatId, key: setting.key },
        { $setOnInsert: setting },
        { upsert: true }
      );
      if (res.upsertedCount) settingInserted += 1;
    }

    // 5. Optional clearly-marked development sample docs (only with --with-samples flag)
    let sampleSummary = null;
    if (includeSamples) {
      const wardRes = await Ward.updateOne(
        { panchayatId: panchayat._id, wardNumber: 1 },
        {
          $setOnInsert: {
            panchayatId: panchayat._id,
            wardNumber: 1,
            name: {
              en: 'Ward 1 (Development Sample)',
              te: 'వార్డు 1 (అభివృద్ధి నమూనా)',
            },
            habitations: ['Sample Habitation — Replace With Official Record'],
            aggregateStats: {
              households: null,
              population: null,
              note: 'Development sample only — pending official MPDO/SEC record.',
            },
            verification: {
              status: 'development_sample',
              reviewNotes: 'Do NOT display as real verified ward data.',
            },
          },
        },
        { upsert: true }
      );

      const srcRes = await LegalSource.updateOne(
        { officialUrl: 'https://www.indiacode.nic.in' },
        {
          $setOnInsert: {
            title: 'India Code — Official Repository of Central and State Acts',
            officialUrl: 'https://www.indiacode.nic.in',
            publisher: 'Legislative Department, Ministry of Law and Justice, GoI',
            documentType: 'official_guide',
            lastCheckedAt: new Date('2026-12-22'),
          },
        },
        { upsert: true }
      );

      const annRes = await Announcement.updateOne(
        {
          panchayatId: panchayat._id,
          'title.en': 'SALUGU 360° Platform Under Development (Sample Notice)',
        },
        {
          $setOnInsert: {
            panchayatId: panchayat._id,
            type: 'notice',
            title: {
              en: 'SALUGU 360° Platform Under Development (Sample Notice)',
              te: 'SALUGU 360° వేదిక అభివృద్ధి దశలో ఉంది (నమూనా ప్రకటన)',
            },
            body: {
              en: 'This is a development sample notice verifying MongoDB Atlas storage. Official Panchayat notices will appear here only after authorized verification.',
              te: 'ఇది MongoDB Atlas డేటాబేస్ పరీక్ష కోసం జోడించిన నమూనా ప్రకటన మాత్రమే. అధికారిక ధృవీకరణ తర్వాత అసలైన పంచాయతీ ప్రకటనలు ఇక్కడ కనిపిస్తాయి.',
            },
            isPinned: false,
            verification: {
              status: 'development_sample',
              reviewNotes: 'Seeded via --with-samples for Phase 3 testing.',
            },
          },
        },
        { upsert: true }
      );

      sampleSummary = {
        sampleWardInserted: wardRes.upsertedCount,
        legalSourceInserted: srcRes.upsertedCount,
        sampleAnnouncementInserted: annRes.upsertedCount,
      };
    }

    logger.info(
      {
        permissionsTotal: PERMISSIONS.length,
        permissionsInserted: permInserted,
        rolesTotal: ROLES.length,
        rolesInserted: roleInserted,
        panchayatInserted: panchayatRes.upsertedCount,
        settingsInserted: settingInserted,
        ...(sampleSummary ? { samples: sampleSummary } : {}),
      },
      'Idempotent foundation seed completed safely (zero existing records overwritten or deleted).'
    );
  } finally {
    await disconnectDatabase();
  }
}

seedFoundation().catch((err) => {
  logger.error({ errName: err.name, errMessage: err.message }, 'Seed script failed');
  process.exitCode = 1;
});
