import mongoose from 'mongoose';
import { localizedTextSchema, verificationMetaSchema } from './shared.schemas.js';

const { Schema } = mongoose;

export const GIS_FEATURE_TYPES = [
  'gp_boundary',
  'ward_boundary',
  'revenue_village_boundary',
  'habitation',
  'settlement',
  'public_road',
  'school',
  'anganwadi',
  'healthcare',
  'drinking_water',
  'govt_office',
  'community_hall',
  'agriculture_infra',
  'development_project',
  'emergency_facility',
  'cultural_landmark',
];

function isValidLngLatPair(coord) {
  return (
    Array.isArray(coord) &&
    coord.length === 2 &&
    Number.isFinite(coord[0]) &&
    Number.isFinite(coord[1]) &&
    coord[0] >= -180 &&
    coord[0] <= 180 &&
    coord[1] >= -90 &&
    coord[1] <= 90
  );
}

export function validateGeoJsonGeometry(geometry) {
  if (!geometry || typeof geometry !== 'object') return false;
  const { type, coordinates } = geometry;
  if (type === 'Point') return isValidLngLatPair(coordinates);
  if (type === 'LineString') {
    return (
      Array.isArray(coordinates) && coordinates.length >= 2 && coordinates.every(isValidLngLatPair)
    );
  }
  if (type === 'Polygon') {
    if (!Array.isArray(coordinates) || coordinates.length === 0) return false;
    return coordinates.every((ring) => {
      if (!Array.isArray(ring) || ring.length < 4) return false;
      if (!ring.every(isValidLngLatPair)) return false;
      const first = ring[0];
      const last = ring[ring.length - 1];
      return first[0] === last[0] && first[1] === last[1];
    });
  }
  return false;
}

const geoJsonGeometrySchema = new Schema(
  {
    type: { type: String, enum: ['Point', 'LineString', 'Polygon'], required: true },
    coordinates: { type: Schema.Types.Mixed, required: true },
  },
  { _id: false }
);

/**
 * WGS84 GeoJSON public geographic feature (strict [longitude, latitude] ordering).
 * Private residences, vulnerable households, health cases, and sacred/restricted locations
 * are strictly forbidden from public mapping (`isSensitive: true` or `publicVisibility: false`).
 */
const geographicFeatureSchema = new Schema(
  {
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    featureType: { type: String, enum: GIS_FEATURE_TYPES, required: true, index: true },
    scopeLevel: {
      type: String,
      enum: ['asr_regional_reference', 'salugu_verified'],
      default: 'salugu_verified',
      index: true,
    },
    name: { type: localizedTextSchema, required: true },
    description: {
      en: { type: String, default: '', trim: true },
      te: { type: String, default: '', trim: true },
    },
    geometry: {
      type: geoJsonGeometrySchema,
      required: true,
      validate: {
        validator: validateGeoJsonGeometry,
        message: 'Invalid WGS84 GeoJSON geometry ([longitude, latitude] order required).',
      },
    },
    wardId: { type: Schema.Types.ObjectId, ref: 'Ward', default: null, index: true },
    relatedProjectId: { type: Schema.Types.ObjectId, ref: 'DevelopmentProject', default: null },
    relatedInstitutionId: {
      type: Schema.Types.ObjectId,
      ref: 'CommunityInstitution',
      default: null,
    },
    sourceReference: { type: String, required: true, trim: true },
    accuracyMeta: { type: String, default: 'Pending field/LGD verification', trim: true },
    isSensitive: { type: Boolean, default: false, index: true },
    publicVisibility: { type: Boolean, default: true, index: true },
    editorialStatus: {
      type: String,
      enum: ['draft', 'verified', 'published', 'archived'],
      default: 'draft',
      index: true,
    },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    verification: { type: verificationMetaSchema, default: () => ({}) },
  },
  { timestamps: true, collection: 'geographic_features' }
);

geographicFeatureSchema.index({ geometry: '2dsphere' });
geographicFeatureSchema.index({ editorialStatus: 1, publicVisibility: 1, isSensitive: 1 });

export const GeographicFeature =
  mongoose.models.GeographicFeature || mongoose.model('GeographicFeature', geographicFeatureSchema);
