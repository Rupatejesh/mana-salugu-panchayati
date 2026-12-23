import mongoose from 'mongoose';
import { attachmentSchema, geoPointSchema } from './shared.schemas.js';

const { Schema } = mongoose;

export const GRIEVANCE_CATEGORIES = [
  'drinking_water',
  'roads',
  'drainage',
  'sanitation',
  'streetlights',
  'electricity',
  'public_infrastructure',
  'education',
  'healthcare',
  'welfare_schemes',
  'environmental_concerns',
  'land_related_concerns',
  'forest_rights_concerns',
  'public_service_delivery',
  'other',
];

export const GRIEVANCE_STATUSES = [
  'submitted',
  'under_review',
  'assigned',
  'in_progress',
  'resolved',
  'citizen_feedback',
  'closed',
  'reopened',
  'escalated',
];

export const GRIEVANCE_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const grievanceSchema = new Schema(
  {
    trackingCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    lookupTokenHash: { type: String, required: true, select: false },
    panchayatId: { type: Schema.Types.ObjectId, ref: 'Panchayat', required: true, index: true },
    wardId: { type: Schema.Types.ObjectId, ref: 'Ward', required: true },
    category: { type: String, enum: GRIEVANCE_CATEGORIES, required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 160 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 3000 },
    attachments: { type: [attachmentSchema], default: [] },
    geoPoint: { type: geoPointSchema, default: null },
    geoConsent: { type: Boolean, default: false },
    isGuest: { type: Boolean, default: false },
    submittedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    // Stored privately for updates; never returned on public tracking responses.
    contactEmail: { type: String, default: '', trim: true, lowercase: true, select: false },
    status: { type: String, enum: GRIEVANCE_STATUSES, default: 'submitted', index: true },
    priority: { type: String, enum: GRIEVANCE_PRIORITIES, default: 'medium', index: true },
    department: { type: String, default: '', trim: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    slaDueDate: { type: Date, default: null },
    resolutionEvidence: { type: [attachmentSchema], default: [] },
    resolutionSummary: { type: String, default: '', trim: true },
    satisfactionRating: { type: Number, min: 1, max: 5, default: null },
    satisfactionComment: { type: String, default: '', trim: true, maxlength: 1000 },
    // Clearly distinguish internal platform tickets from official government portal filings.
    isOfficialGovtLinked: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    collection: 'grievances',
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.lookupTokenHash;
        delete ret.contactEmail;
        delete ret.__v;
        return ret;
      },
    },
  }
);

grievanceSchema.index({ wardId: 1, status: 1, createdAt: -1 });
grievanceSchema.index({ submittedBy: 1, createdAt: -1 });
grievanceSchema.index({ slaDueDate: 1 });

export const Grievance = mongoose.model('Grievance', grievanceSchema);
