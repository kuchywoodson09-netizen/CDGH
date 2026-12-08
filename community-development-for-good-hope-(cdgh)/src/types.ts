export type PostCategory =
  | 'announcement'
  | 'activity'
  | 'event'
  | 'opportunity'
  | 'report'
  | 'story';

export type ApplicationType = 'partnership' | 'volunteer' | 'sponsorship' | 'contact';

export type ApplicationStatus = 'new' | 'reviewing' | 'approved' | 'archived';

export type PledgeStatus = 'pending' | 'verified' | 'cancelled';

export interface SocialLinks {
  facebook: string;
  linkedin: string;
  x: string;
  youtube: string;
}

export interface OrgSettings {
  orgName: string;
  tagline: string;
  location: string;
  registrationStatusSummary: string;
  registrationDetail: string;
  collaboratingPartnerName: string;
  contactEmail: string;
  whatsappNumber: string;
  phoneNumber: string;
  socialLinks: SocialLinks;
  donationsEnabled: boolean;
  donationNotice: string;
  mpesaPaybill: string;
  mpesaAccount: string;
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  bankSwift: string;
  externalDonationUrl: string;
}

export interface LeadershipMember {
  id: string;
  fullName: string;
  roleTitle: string;
  bio: string;
  photoUrl: string;
  displayOrder: number;
  needsRoleConfirmation?: boolean;
  verificationNote?: string;
}

export interface ProgramItem {
  id: string;
  slug: string;
  indexOrder: number;
  title: string;
  pillarCategory: string;
  summary: string;
  fullDescription: string;
  targetCommunities: string;
  keyActivities: string[];
  locationScope: string;
  coverImageUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  updatedAt: string;
}

export interface ImpactMetric {
  id: string;
  label: string;
  valueText: string;
  statusLabel: 'Verified Field Data' | 'Verified from Profile' | 'Pending Verified Reporting';
  reportingPeriod: string;
  sourceNote: string;
}

export interface PostItem {
  id: string;
  title: string;
  category: PostCategory;
  excerpt: string;
  body: string;
  authorName: string;
  coverImageUrl: string;
  attachmentUrl: string;
  publishedAt: string;
  isPublished: boolean;
}

export interface MediaItem {
  id: string;
  title: string;
  caption: string;
  mediaType: 'photo' | 'video';
  mediaUrl: string;
  programId: string;
  consentVerified: boolean;
  isIllustrative: boolean;
  capturedDate: string;
}

export interface ApplicationRecord {
  id: string;
  referenceCode: string;
  type: ApplicationType;
  applicantName: string;
  organizationName: string;
  email: string;
  phone: string;
  country: string;
  programInterest: string;
  availabilityOrScope: string;
  message: string;
  status: ApplicationStatus;
  adminNotes: string;
  createdAt: string;
}

export interface DonationPledge {
  id: string;
  referenceCode: string;
  donorName: string;
  donorEmail: string;
  country: string;
  currency: 'USD' | 'KES';
  amount: number;
  frequency: 'one_time' | 'monthly';
  programId: string;
  programTitle: string;
  paymentMethod: 'mpesa' | 'bank_transfer' | 'external_link';
  transactionRef: string;
  status: PledgeStatus;
  createdAt: string;
}

export interface SiteContentBundle {
  settings: OrgSettings;
  leadership: LeadershipMember[];
  programs: ProgramItem[];
  impactMetrics: ImpactMetric[];
  posts: PostItem[];
  media: MediaItem[];
  capabilities: {
    supabaseConfigured: boolean;
    resendConfigured: boolean;
    gaMeasurementId: string;
  };
}
