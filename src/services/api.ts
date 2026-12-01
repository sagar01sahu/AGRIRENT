import { AdvisoryItem, CommunityPost, NotificationItem, Order, OrderStatus, Product, UserRole, Zone } from '../types/agrirent';

const API_BASE = '/api/v1';

export interface AuthSession {
  token: string;
  userId: string;
  name: string;
  phone: string;
  role: UserRole;
  zoneId: string;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

interface BackendZone {
  id: string;
  name: string;
  pincodeList?: string;
}

interface BackendEquipment {
  id: string;
  vendorId: string;
  modelName?: string;
  type: string;
  baseHourlyRate: number;
  acreageFactor: number;
  zoneId?: string;
  status?: string;
}

interface BackendBooking {
  id: string;
  farmerId: string;
  vendorId: string;
  equipmentId: string;
  serviceType: string;
  landAcres: number;
  bookingDate: string;
  slotId: string;
  estimatedCost: number;
  status: string;
  zoneId?: string;
  notes?: string;
  createdAt?: string;
}

const SESSION_KEY = 'agrirent_auth_session';
const SYNC_CHANNEL = 'agrirent_realtime_sync';

export function getStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null) {
  if (session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

function getHeaders(): HeadersInit {
  const session = getStoredSession();
  return {
    'Content-Type': 'application/json',
    ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
  };
}

async function requestRaw<T>(path: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { ...getHeaders(), ...(options?.headers || {}) },
      signal: controller.signal,
    });
    const text = await res.text();
    const parsed = text ? JSON.parse(text) : null;
    if (!res.ok) {
      const msg = parsed?.message || parsed?.error || `Request failed (${res.status})`;
      throw new Error(msg);
    }
    return parsed as T;
  } finally {
    clearTimeout(timeout);
  }
}

async function requestData<T>(path: string, options?: RequestInit): Promise<T> {
  const wrapped = await requestRaw<ApiResponse<T> | T>(path, options);
  if (wrapped && typeof wrapped === 'object' && 'data' in wrapped && 'success' in wrapped) {
    return (wrapped as ApiResponse<T>).data;
  }
  return wrapped as T;
}

function mapBookingStatus(status: string): OrderStatus {
  const s = (status || '').toUpperCase();
  if (s === 'CONFIRMED') return 'CONFIRMED';
  if (s === 'ASSIGNED') return 'ASSIGNED';
  if (s === 'IN_PROGRESS') return 'IN_PROGRESS';
  if (s === 'COMPLETED') return 'COMPLETED';
  if (s === 'CANCELLED') return 'CANCELLED';
  if (s === 'CLOSED') return 'CLOSED';
  if (s === 'MATCHED') return 'MATCHED';
  return 'PENDING';
}

function toBackendStatus(status: OrderStatus): string {
  if (status === 'CLOSED') return 'COMPLETED';
  return status;
}

function mapBookingToOrder(b: BackendBooking): Order {
  return {
    id: b.id,
    farmerId: b.farmerId,
    farmerName: b.farmerId,
    farmerPhone: '',
    farmerPlot: b.notes || `Zone ${b.zoneId || '-'} (${b.landAcres} acres)`,
    zoneId: b.zoneId || '',
    vendorId: b.vendorId,
    vendorName: b.vendorId,
    productId: b.equipmentId,
    productName: b.serviceType,
    landSizeAcres: b.landAcres,
    slot: b.slotId,
    scheduledDate: b.bookingDate,
    status: mapBookingStatus(b.status),
    price: b.estimatedCost,
    durationHours: Number((b.landAcres / 2).toFixed(1)),
    paymentStatus: b.status === 'COMPLETED' ? 'CAPTURED' : 'UNPAID',
    history: [
      {
        status: mapBookingStatus(b.status),
        timestamp: b.createdAt ? new Date(b.createdAt).toLocaleTimeString() : 'Live',
        note: 'Database record',
      },
    ],
  };
}

function mapZone(z: BackendZone): Zone {
  return {
    id: z.id,
    name: z.name,
    region: 'Operational zone',
    villages: (z.pincodeList || '')
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)
      .map((pin, idx) => ({
        id: `${z.id}_v${idx}`,
        name: `${z.name} (${pin})`,
        pincode: pin,
        zoneId: z.id,
      })),
  };
}

export const backendApi = {
  async checkHealth(): Promise<boolean> {
    try {
      const data = await requestRaw<{ status?: string }>('/actuator/health');
      return data?.status === 'UP';
    } catch {
      return false;
    }
  },

  async login(phone: string, pin: string, role: UserRole): Promise<AuthSession> {
    const res = await requestData<{
      accessToken?: string;
      userId: string;
      phone: string;
      role?: string;
      zoneId?: string;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, pin }),
    });
    const session: AuthSession = {
      token: res.accessToken || '',
      userId: res.userId,
      name: res.phone || phone,
      phone: res.phone || phone,
      role,
      zoneId: res.zoneId || '',
    };
    saveSession(session);
    return session;
  },

  async register(
    name: string,
    phone: string,
    pin: string,
    zoneId: string,
    role: UserRole
  ): Promise<AuthSession> {
    const res = await requestData<{
      accessToken?: string;
      userId: string;
      phone: string;
      zoneId?: string;
    }>('/auth/register/farmer', {
      method: 'POST',
      body: JSON.stringify({ phone, pin, zoneId, lang: 'en' }),
    });

    if (role === 'VENDOR') {
      await requestData('/auth/vendor/kyc', {
        method: 'POST',
        body: JSON.stringify({
          userId: res.userId,
          businessName: name,
          documentsJson: JSON.stringify({ registeredVia: 'web' }),
        }),
      });
    }

    const session: AuthSession = {
      token: res.accessToken || '',
      userId: res.userId,
      name: name || res.phone || phone,
      phone: res.phone || phone,
      role,
      zoneId: res.zoneId || zoneId,
    };
    saveSession(session);
    return session;
  },

  async fetchZones(): Promise<Zone[]> {
    const list = await requestData<BackendZone[]>('/zone');
    return list.map(mapZone);
  },

  async resolveZone(pincode: string): Promise<Zone | null> {
    try {
      const z = await requestData<BackendZone>(`/zone/resolve?pincode=${encodeURIComponent(pincode)}`);
      return z ? mapZone(z) : null;
    } catch {
      return null;
    }
  },

  async createZone(id: string, name: string, pincodeList: string): Promise<Zone> {
    const z = await requestData<BackendZone>('/zone', {
      method: 'POST',
      body: JSON.stringify({ id, name, pincodeList }),
    });
    return mapZone(z);
  },

  async fetchCatalog(zoneId?: string): Promise<Product[]> {
    const qs = zoneId ? `?zoneId=${encodeURIComponent(zoneId)}` : '';
    const list = await requestData<BackendEquipment[]>(`/catalog/equipment${qs}`);
    return list.map((e) => ({
      id: e.id,
      name: e.modelName || e.type,
      category: e.type,
      description: `Vendor ${e.vendorId} • Zone ${e.zoneId || 'Unassigned'}`,
      pricingModel: 'HOURLY_ACRE_AUTO',
      pricingLabel: `₹${e.baseHourlyRate} / hr`,
      rate: e.baseHourlyRate,
      throughputPerHour: e.acreageFactor || 2.5,
      minLeadDays: 0,
      icon: e.type.toLowerCase().includes('drone')
        ? 'drone'
        : e.type.toLowerCase().includes('harvest')
        ? 'wheat'
        : 'tractor',
      active: (e.status || 'AVAILABLE').toUpperCase() === 'AVAILABLE',
      vendorId: e.vendorId,
      zoneId: e.zoneId,
      status: e.status || 'AVAILABLE',
    }));
  },

  async createEquipment(eq: {
    id: string;
    vendorId: string;
    modelName: string;
    type: string;
    baseHourlyRate: number;
    acreageFactor: number;
    zoneId: string;
    status?: string;
  }): Promise<void> {
    await requestData('/catalog/equipment', {
      method: 'POST',
      body: JSON.stringify({ ...eq, status: eq.status || 'AVAILABLE' }),
    });
  },

  async fetchFarmerOrders(farmerId: string): Promise<Order[]> {
    const list = await requestData<BackendBooking[]>(`/order/farmer/${encodeURIComponent(farmerId)}`);
    return list.map(mapBookingToOrder);
  },

  async fetchVendorOrders(vendorId: string): Promise<Order[]> {
    const list = await requestData<BackendBooking[]>(`/order/vendor/${encodeURIComponent(vendorId)}`);
    return list.map(mapBookingToOrder);
  },

  async bookOrder(order: {
    farmerId: string;
    vendorId: string;
    equipmentId: string;
    serviceType: string;
    landAcres: number;
    bookingDate: string;
    slotId: string;
    estimatedCost: number;
    zoneId: string;
    notes: string;
  }): Promise<Order> {
    const created = await requestData<BackendBooking>('/order/book', {
      method: 'POST',
      body: JSON.stringify(order),
    });
    return mapBookingToOrder(created);
  },

  async updateOrderStatus(orderId: string, status: OrderStatus, currentStatus?: OrderStatus): Promise<void> {
    if (currentStatus === 'CONFIRMED' && status === 'IN_PROGRESS') {
      await requestData(`/order/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'ASSIGNED' }),
      });
    }
    await requestData(`/order/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: toBackendStatus(status) }),
    });
  },

  async initiatePayment(orderId: string, amount: number): Promise<void> {
    await requestData('/payment/initiate', {
      method: 'POST',
      body: JSON.stringify({ bookingId: orderId, amount, method: 'UPI' }),
    });
  },

  async fetchAdvisories(): Promise<AdvisoryItem[]> {
    const list = await requestData<
      { id: string; title?: string; content?: string; category?: string; createdAt?: string }[]
    >('/advisory/articles');
    return list
      .filter((a) => a.category !== 'COMMUNITY_POST')
      .map((a) => ({
        id: a.id,
        type: 'CROP_TIP',
        severity: 'MEDIUM',
        title: a.title || 'Agronomy advisory',
        message: a.content || '',
        date: a.createdAt ? new Date(a.createdAt).toLocaleDateString() : 'Live',
      }));
  },

  async fetchCommunityPosts(): Promise<CommunityPost[]> {
    const list = await requestData<
      {
        id: string;
        title?: string;
        cropTag?: string;
        zoneTag?: string;
        category?: string;
        content?: string;
        authorOrg?: string;
        createdAt?: string;
      }[]
    >('/advisory/articles');
    return list
      .filter((a) => a.category === 'COMMUNITY_POST')
      .map((a) => {
        const [authorName, authorRole] = (a.authorOrg || 'Farmer|FARMER').split('|');
        return {
          id: a.id,
          authorName: authorName || 'Farmer',
          authorRole: (authorRole as UserRole) || 'FARMER',
          title: a.title || '',
          body: a.content || '',
          tags: [a.cropTag || 'General', ...(a.zoneTag ? [a.zoneTag] : [])],
          upvotes: 0,
          resolved: false,
          createdAt: a.createdAt ? new Date(a.createdAt).toLocaleString() : 'Live',
          comments: [],
        };
      });
  },

  async createCommunityPost(post: {
    title: string;
    body: string;
    tags: string[];
    authorName: string;
    authorRole: UserRole;
  }): Promise<CommunityPost> {
    const saved = await requestData<{
      id: string;
      title: string;
      cropTag: string;
      zoneTag?: string;
      content: string;
      authorOrg?: string;
      createdAt?: string;
    }>('/advisory/articles', {
      method: 'POST',
      body: JSON.stringify({
        title: post.title,
        cropTag: post.tags[0] || 'General',
        zoneTag: post.tags[1] || '',
        category: 'COMMUNITY_POST',
        content: post.body,
        authorOrg: `${post.authorName}|${post.authorRole}`,
      }),
    });
    return {
      id: saved.id,
      authorName: post.authorName,
      authorRole: post.authorRole,
      title: saved.title,
      body: saved.content,
      tags: post.tags,
      upvotes: 0,
      resolved: false,
      createdAt: saved.createdAt ? new Date(saved.createdAt).toLocaleString() : 'Just now',
      comments: [],
    };
  },

  async fetchNotifications(recipientId: string): Promise<NotificationItem[]> {
    try {
      const list = await requestData<
        { id: string; title?: string; message?: string; channel?: string; createdAt?: string; read?: boolean }[]
      >(`/notification/${encodeURIComponent(recipientId)}`);
      return list.map((n) => ({
        id: n.id,
        title: n.title || 'Notification',
        detail: n.message || '',
        time: n.createdAt ? new Date(n.createdAt).toLocaleTimeString() : 'Live',
        read: Boolean(n.read),
        channel: (n.channel as 'PUSH' | 'SMS' | 'WHATSAPP') || 'PUSH',
      }));
    } catch {
      return [];
    }
  },

  async sendAiChat(prompt: string, farmerId: string, zoneId: string): Promise<string> {
    const res = await requestData<{ reply?: string; answer?: string; response?: string }>('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ prompt, farmerId, zoneId, preferredLang: 'en' }),
    });
    return res.reply || res.answer || res.response || 'No response from AI service.';
  },
};

export function broadcastStateSync(type: string, payload: unknown) {
  try {
    const channel = new BroadcastChannel(SYNC_CHANNEL);
    channel.postMessage({ type, payload, ts: Date.now() });
    channel.close();
  } catch {
    // ignore
  }
}

export function subscribeStateSync(onMessage: (type: string, payload: unknown) => void): () => void {
  try {
    const channel = new BroadcastChannel(SYNC_CHANNEL);
    channel.onmessage = (ev) => {
      if (ev.data?.type) {
        onMessage(ev.data.type, ev.data.payload);
      }
    };
    return () => channel.close();
  } catch {
    return () => {};
  }
}
