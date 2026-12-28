export type PropertyCategory =
  | 'Residential'
  | 'Commercial'
  | 'Land'
  | 'Apartments'
  | 'Houses'
  | 'Rental';

export type TransactionType = 'Sale' | 'Rent' | 'Lease';

export type PropertyStatus = 'Available' | 'Under Offer' | 'Sold' | 'Rented';

export type VerificationStatus = 'Pending Review' | 'Unverified' | 'Verified';

export type InquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Inspection Scheduled'
  | 'Negotiation'
  | 'Closed'
  | 'Not Interested';

export type InquiryCategory =
  | 'General'
  | 'Property'
  | 'Investment'
  | 'Service'
  | 'Diaspora Advisory';

export type InspectionStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled'
  | 'Rescheduled';

export interface PropertyImage {
  id: string;
  propertyId: string;
  path: string;
  alt: string;
  sortOrder: number;
  isPrimary: boolean;
  createdAt: string;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  category: PropertyCategory;
  transactionType: TransactionType;
  price: number;
  currency: 'GHS' | 'USD';
  location: string;
  region: string;
  description: string;
  bedrooms: number | null;
  bathrooms: number | null;
  landSize: string | null;
  buildingSize: string | null;
  amenities: string[];
  status: PropertyStatus;
  verificationStatus: VerificationStatus;
  featured: boolean;
  published: boolean;
  isSample: boolean;
  images: PropertyImage[];
  createdAt: string;
  updatedAt: string;
}

export interface Inquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  propertyId: string | null;
  propertyTitle: string | null;
  category: InquiryCategory;
  message: string;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface InspectionRequest {
  id: string;
  name: string;
  phone: string;
  email: string;
  propertyId: string | null;
  propertyTitle: string | null;
  preferredDate: string;
  preferredTime: string;
  message: string;
  status: InspectionStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  orderIndex: number;
  title: string;
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  idealFor: string;
}

export interface Testimonial {
  id: string;
  clientName: string;
  clientRole: string;
  quote: string;
  approved: boolean;
  createdAt: string;
}

export interface SiteSettings {
  businessName: string;
  businessPhone: string;
  whatsappNumber: string;
  businessEmail: string;
  officeAddress: string;
  businessHours: string;
  heroHeading: string;
  heroDescription: string;
  facebookUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  updatedAt: string;
}

export interface AboutOwner {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  sortOrder: number;
  updatedAt?: string;
}

export interface AdminStats {
  totalProperties: number;
  availableProperties: number;
  soldProperties: number;
  rentedProperties: number;
  totalInquiries: number;
  newInquiries: number;
  pendingInspections: number;
}

export interface AdminAuthStatus {
  authenticated: boolean;
  setupRequired: boolean;
  envConfigured: boolean;
}
