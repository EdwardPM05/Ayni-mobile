import { Timestamp } from 'firebase/firestore';

export interface User {
  uid: string;
  name: string;
  email: string;
  phone: string;
  photoURL: string;
  roles: {
    client: boolean;
    professional: boolean;
  };
  activeMode: 'client' | 'professional';
  location?: {
    lat: number;
    lng: number;
    updatedAt: Timestamp;
  };
  createdAt: Timestamp;
}

export interface ProfessionalProfile {
  uid: string;
  category: string;
  specialties: string[];
  description: string;
  avatarURL: string;
  coverURL: string;
  gallery: string[];
  rating: number;
  totalReviews: number;
  totalJobs: number;
  recommendPct: number;
  coverageAreas: string[];
  baseLocation: {
    lat: number;
    lng: number;
  };
  services: {
    name: string;
    priceMin: number;
    priceMax: number;
    note?: string;
    isQuoteOnly: boolean;
  }[];
  kycStatus: 'pending' | 'verified' | 'rejected';
  kycDocuments: string[];
  isOnline: boolean;
  createdAt: Timestamp;
}

export interface ServiceRequest {
  id: string;
  clientId: string;
  professionalId: string | null;
  category: string;
  description: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  status: 'searching' | 'quoted' | 'accepted' | 'in_progress' | 'completed' | 'cancelled' | 'disputed';
  quote: {
    amount: number;
    includesCommission: boolean;
    note?: string;
  } | null;
  scheduledDate: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Chat {
  id: string;
  participants: string[];
  lastMessage: string;
  lastMessageAt: Timestamp;
  scriptStep?: number;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  attachments: string[];
  createdAt: Timestamp;
}

export interface Payment {
  id: string;
  requestId: string;
  clientId: string;
  professionalId: string;
  amount: number;
  commissionPct: number;
  method: 'yape' | 'plin';
  status: 'held' | 'released' | 'refunded';
  createdAt: Timestamp;
  releasedAt: Timestamp | null;
}

export interface Review {
  id: string;
  requestId: string;
  clientId: string;
  professionalId: string;
  rating: number;
  comment: string;
  createdAt: Timestamp;
}

export interface SupportTicket {
  id: string;
  clientId: string;
  code: string;
  fullName: string;
  documentId: string;
  category: 'Producto defectuoso' | 'Retraso en entrega' | 'Cobro indebido' | 'Mala atención' | 'Otro';
  description: string;
  purchaseDate: string;
  evidence: string[];
  status: 'registered' | 'in_review' | 'resolved';
  notifyEmail: string | null;
  createdAt: Timestamp;
}

export interface ProfessionalCard {
  uid: string;
  name: string;
  photoURL: string;
  category: string;
  specialties: string[];
  rating: number;
  totalReviews: number;
  distance?: number;
  isOnline: boolean;
}