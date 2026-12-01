export type UserRole = 'FARMER' | 'VENDOR' | 'ADMIN' | 'EXPERT';

export type Language = 'en' | 'hi' | 'pa';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'MATCHED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CLOSED'
  | 'CANCELLED';

export type PricingModel = 'HOURLY_ACRE_AUTO' | 'HOURLY_OR_ACRE' | 'PER_ACRE' | 'FLAT_PER_SAMPLE' | 'DAILY_PLUS_SETUP';

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  pricingModel: PricingModel;
  pricingLabel: string;
  rate: number; // INR
  setupFee?: number;
  throughputPerHour: number; // acres/hr
  minLeadDays: number;
  icon: string;
  active: boolean;
  vendorId?: string;
  zoneId?: string;
  status?: string;
}

export interface Village {
  id: string;
  name: string;
  pincode: string;
  zoneId: string;
}

export interface Zone {
  id: string;
  name: string;
  region: string;
  villages: Village[];
}

export interface Vendor {
  id: string;
  name: string;
  phone: string;
  zoneId: string;
  status: 'APPROVED' | 'PENDING_KYC' | 'SUSPENDED';
  equipmentIds: string[];
  avgRating: number;
  reviewCount: number;
  availableSlots: string[];
}

export interface OrderStatusEntry {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  farmerPlot: string;
  zoneId: string;
  vendorId?: string;
  vendorName?: string;
  productId: string;
  productName: string;
  landSizeAcres: number;
  slot: string;
  scheduledDate: string;
  status: OrderStatus;
  price: number;
  durationHours: number;
  paymentStatus: 'UNPAID' | 'CAPTURED' | 'REFUNDED';
  history: OrderStatusEntry[];
}

export interface CommunityComment {
  id: string;
  authorName: string;
  authorRole: UserRole;
  body: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorRole: UserRole;
  title: string;
  body: string;
  tags: string[];
  upvotes: number;
  upvotedByMe?: boolean;
  resolved: boolean;
  createdAt: string;
  comments: CommunityComment[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AdvisoryItem {
  id: string;
  type: 'WEATHER_ALERT' | 'CROP_TIP' | 'SOIL_ACTION';
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  message: string;
  date: string;
}

export interface ExpertApplication {
  id: string;
  name: string;
  specialty: string;
  credentials: string;
  zoneName: string;
  status: 'VERIFIED' | 'PENDING';
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  channel: 'PUSH' | 'SMS' | 'WHATSAPP';
}
