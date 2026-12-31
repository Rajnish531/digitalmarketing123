import { z } from 'zod';
import { LEAD_STATUSES } from '../data/defaultServices.ts';

export const seoCheckSchema = z.object({
  url: z.string().trim().min(3, 'Enter a valid website URL').max(2048),
});

export const leadCreateSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  businessName: z.string().trim().min(2, 'Business name is required').max(160),
  mobile: z
    .string()
    .trim()
    .min(7, 'Valid mobile number is required')
    .max(24)
    .regex(/^[+\d\s\-()]+$/, 'Mobile number contains invalid characters'),
  whatsapp: z
    .string()
    .trim()
    .max(24)
    .regex(/^[+\d\s\-()]*$/, 'WhatsApp number contains invalid characters')
    .optional()
    .or(z.literal('')),
  email: z.string().trim().email('Enter a valid email address').max(160).optional().or(z.literal('')),
  websiteUrl: z.string().trim().max(500).optional().or(z.literal('')),
  city: z.string().trim().max(100).optional().or(z.literal('')),
  country: z.string().trim().max(100).optional().or(z.literal('India')),
  interestedService: z.string().trim().min(2, 'Please select an interested service').max(160),
  monthlyBudget: z.string().trim().max(100).optional().or(z.literal('')),
  requirement: z.string().trim().max(2000).optional().or(z.literal('')),
  leadSource: z.string().trim().max(80).optional().default('website'),
  toolType: z.string().trim().max(80).optional().or(z.literal('')),
  auditReference: z.string().trim().max(64).optional().or(z.literal('')),
  utmSource: z.string().trim().max(120).optional().or(z.literal('')),
  utmMedium: z.string().trim().max(120).optional().or(z.literal('')),
  utmCampaign: z.string().trim().max(120).optional().or(z.literal('')),
  referrer: z.string().trim().max(300).optional().or(z.literal('')),
  consentContact: z.literal(true, {
    error: 'Please check the consent box so our team can contact you regarding this enquiry.',
  }),
  consentMarketing: z.boolean().optional().default(false),
  // Anti-spam honeypot field — must remain empty
  companyFax: z.string().max(0, 'Invalid submission').optional().or(z.literal('')),
});

export const auditSaveSchema = z.object({
  toolType: z.enum([
    'seo_checker',
    'gmb_audit',
    'social_audit',
    'ads_planner',
    'whatsapp_builder',
    'keyword_ideas',
    'roi_calculator',
    'landing_checklist',
  ]),
  mode: z.enum(['live_audit', 'manual_checklist', 'interactive_demo']),
  targetUrl: z.string().trim().max(500).optional().nullable(),
  businessName: z.string().trim().max(160).optional().nullable(),
  score: z.number().int().min(0).max(100).optional().nullable(),
  scoreLabel: z.string().trim().max(200).optional().nullable(),
  inputPayload: z.record(z.string(), z.unknown()),
  findingsPayload: z.record(z.string(), z.unknown()),
  limitations: z.array(z.string().max(500)).max(20),
});

export const leadUpdateSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  assignedTo: z.string().uuid().nullable().optional(),
  followUpDate: z.string().trim().max(32).nullable().optional(),
  followUpStatus: z.enum(['Pending', 'Scheduled', 'Completed', 'Overdue', 'None']).optional(),
});

export const leadNoteCreateSchema = z.object({
  noteText: z.string().trim().min(1, 'Note cannot be empty').max(2000),
});

export const serviceUpdateSchema = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  summary: z.string().trim().min(10).max(800).optional(),
  isActive: z.boolean().optional(),
});

export function formatReferenceCode(prefix: 'GI' | 'AUD'): string {
  const year = new Date().getUTCFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 6; i++) {
    rand += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `${prefix}-${year}-${rand}`;
}
