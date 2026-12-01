import React, { useCallback, useEffect, useState } from 'react';
import {
  AdvisoryItem,
  CommunityPost,
  Language,
  NotificationItem,
  Order,
  OrderStatus,
  Product,
  UserRole,
  Zone,
} from './types/agrirent';
import { NavTab, Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { FarmerDashboard } from './components/FarmerDashboard';
import { CatalogBooking } from './components/CatalogBooking';
import { OrdersTracking } from './components/OrdersTracking';
import { AdvisoryView } from './components/AdvisoryView';
import { CommunityForum } from './components/CommunityForum';
import { AiAssistant } from './components/AiAssistant';
import { VendorPortal } from './components/VendorPortal';
import { AdminConsole } from './components/AdminConsole';
import { AppRoute, HomePage } from './components/HomePage';
import { PortalAuthPage } from './components/PortalAuthPage';
import {
  AuthSession,
  backendApi,
  broadcastStateSync,
  getStoredSession,
  saveSession,
  subscribeStateSync,
} from './services/api';

function parseHashRoute(): AppRoute {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  const valid: AppRoute[] = [
    '/',
    '/login',
    '/farmer/auth',
    '/farmer',
    '/vendor',
    '/admin/auth',
    '/admin',
    '/expert/auth',
    '/expert',
  ];
  return valid.includes(hash as AppRoute) ? (hash as AppRoute) : '/';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());
  const [session, setSession] = useState<AuthSession | null>(() => getStoredSession());
  const [backendOnline, setBackendOnline] = useState(false);

  const [role, setRole] = useState<UserRole>('FARMER');
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  const [vendorId, setVendorId] = useState<string>(
    () => localStorage.getItem('agrirent_vendor_id') || 'ven_101'
  );

  const [products, setProducts] = useState<Product[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [advisories, setAdvisories] = useState<AdvisoryItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const navigateRoute = (next: AppRoute) => {
    window.location.hash = next;
    setRoute(next);
  };

  useEffect(() => {
    const onHash = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (route === '/vendor') {
      setRole('VENDOR');
      setActiveTab('vendor');
    } else if (route === '/admin') {
      setRole('ADMIN');
      setActiveTab('admin');
    } else if (route === '/expert') {
      setRole('EXPERT');
      setActiveTab('community');
    } else if (route === '/farmer') {
      setRole('FARMER');
      setActiveTab('dashboard');
    }
  }, [route]);

  const refreshFromBackend = useCallback(async () => {
    const online = await backendApi.checkHealth();
    setBackendOnline(online);
    if (!online) return;

    const farmerId = session?.userId || '';
    const [
      liveZones,
      liveCatalog,
      liveAdvisories,
      livePosts,
      liveFarmerOrders,
      liveVendorOrders,
      liveNotifs,
    ] = await Promise.all([
      backendApi.fetchZones().catch(() => null),
      backendApi.fetchCatalog().catch(() => null),
      backendApi.fetchAdvisories().catch(() => null),
      backendApi.fetchCommunityPosts().catch(() => null),
      farmerId ? backendApi.fetchFarmerOrders(farmerId).catch(() => null) : Promise.resolve(null),
      vendorId ? backendApi.fetchVendorOrders(vendorId).catch(() => null) : Promise.resolve(null),
      farmerId ? backendApi.fetchNotifications(farmerId).catch(() => null) : Promise.resolve(null),
    ]);

    if (liveZones !== null) setZones(liveZones);
    if (liveCatalog !== null) setProducts(liveCatalog);
    if (liveAdvisories !== null) setAdvisories(liveAdvisories);
    if (livePosts !== null) {
      let metaMap: Record<string, { comments?: CommunityPost['comments']; upvotes?: number; resolved?: boolean }> = {};
      try {
        metaMap = JSON.parse(localStorage.getItem('agrirent_community_meta') || '{}');
      } catch {
        metaMap = {};
      }
      setPosts(
        livePosts.map((p) => ({
          ...p,
          comments: metaMap[p.id]?.comments || p.comments,
          upvotes: metaMap[p.id]?.upvotes ?? p.upvotes,
          resolved: metaMap[p.id]?.resolved ?? p.resolved,
        }))
      );
    }
    if (liveNotifs !== null) setNotifications(liveNotifs);

    if (liveFarmerOrders !== null || liveVendorOrders !== null) {
      const merged = new Map<string, Order>();
      for (const o of liveFarmerOrders || []) merged.set(o.id, o);
      for (const o of liveVendorOrders || []) merged.set(o.id, o);
      setOrders(Array.from(merged.values()));
    }
  }, [session?.userId, vendorId]);

  useEffect(() => {
    refreshFromBackend();
    const timer = setInterval(refreshFromBackend, 4000);
    return () => clearInterval(timer);
  }, [refreshFromBackend]);

  useEffect(() => {
    const unsub = subscribeStateSync((type) => {
      if (type === 'BACKEND_MUTATION') {
        void refreshFromBackend();
      }
    });
    return unsub;
  }, [refreshFromBackend]);

  const handleRoleChange = (nextRole: UserRole) => {
    if (nextRole === 'VENDOR') {
      navigateRoute('/vendor');
    } else if (nextRole === 'ADMIN') {
      navigateRoute(session?.role === 'ADMIN' ? '/admin' : '/admin/auth');
    } else if (nextRole === 'EXPERT') {
      navigateRoute(session?.role === 'EXPERT' ? '/expert' : '/expert/auth');
    } else {
      navigateRoute(session?.role === 'FARMER' ? '/farmer' : '/farmer/auth');
    }
  };

  const handleBookOrder = async (payload: {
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
  }) => {
    const created = await backendApi.bookOrder(payload);
    broadcastStateSync('BACKEND_MUTATION', created.id);
    await refreshFromBackend();
    return created;
  };

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    const current = orders.find((o) => o.id === orderId);
    await backendApi.updateOrderStatus(orderId, nextStatus, current?.status);
    broadcastStateSync('BACKEND_MUTATION', orderId);
    await refreshFromBackend();
  };

  const handleCapturePayment = async (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;
    await backendApi.initiatePayment(orderId, target.price);
    broadcastStateSync('BACKEND_MUTATION', orderId);
    await refreshFromBackend();
  };

  const handleRegisterEquipment = async (eq: {
    id: string;
    vendorId: string;
    modelName: string;
    type: string;
    baseHourlyRate: number;
    acreageFactor: number;
    zoneId: string;
    status: string;
  }) => {
    await backendApi.createEquipment(eq);
    broadcastStateSync('BACKEND_MUTATION', eq.id);
    await refreshFromBackend();
  };

  const handleCreateZone = async (id: string, name: string, pincodeList: string) => {
    await backendApi.createZone(id, name, pincodeList);
    broadcastStateSync('BACKEND_MUTATION', id);
    await refreshFromBackend();
  };

  const saveCommunityMeta = (nextPosts: CommunityPost[]) => {
    const meta: Record<string, { comments: CommunityPost['comments']; upvotes: number; resolved: boolean }> = {};
    for (const p of nextPosts) {
      meta[p.id] = { comments: p.comments, upvotes: p.upvotes, resolved: p.resolved };
    }
    localStorage.setItem('agrirent_community_meta', JSON.stringify(meta));
  };

  const handleCreatePost = async (title: string, body: string, tags: string[]) => {
    const saved = await backendApi.createCommunityPost({
      title,
      body,
      tags,
      authorName: session?.name || session?.phone || 'Farmer',
      authorRole: role,
    });
    setPosts((prev) => [saved, ...prev]);
    broadcastStateSync('BACKEND_MUTATION', saved.id);
    await refreshFromBackend();
  };

  const handleAddComment = (postId: string, body: string) => {
    setPosts((prev) => {
      const next = prev.map((p) =>
        p.id === postId
          ? {
            ...p,
            comments: [
              ...p.comments,
              {
                id: `c-${Date.now()}`,
                authorName: session?.name || session?.phone || 'User',
                authorRole: role,
                body,
                createdAt: 'Just now',
              },
            ],
          }
          : p
      );
      saveCommunityMeta(next);
      return next;
    });
  };

  // Route Views
  if (route === '/') {
    return (
      <HomePage
        products={products}
        backendOnline={backendOnline}
        onNavigateRoute={navigateRoute}
      />
    );
  }

  if (
    route === '/login' ||
    route === '/farmer/auth' ||
    route === '/admin/auth' ||
    route === '/expert/auth'
  ) {
    const initialRole: UserRole =
      route === '/admin/auth' ? 'ADMIN' : route === '/expert/auth' ? 'EXPERT' : 'FARMER';
    return (
      <PortalAuthPage
        initialRole={initialRole}
        zones={zones}
        onNavigateRoute={navigateRoute}
        onAuthSuccess={(newSession) => {
          setSession(newSession);
          if (newSession.role === 'VENDOR') {
            setVendorId(newSession.userId);
            localStorage.setItem('agrirent_vendor_id', newSession.userId);
          }
          navigateRoute(
            newSession.role === 'ADMIN'
              ? '/admin'
              : newSession.role === 'EXPERT'
                ? '/expert'
                : newSession.role === 'VENDOR'
                  ? '/vendor'
                  : '/farmer'
          );
        }}
      />
    );
  }

  if (route === '/farmer' && session?.role !== 'FARMER') {
    return (
      <PortalAuthPage
        initialRole="FARMER"
        zones={zones}
        onNavigateRoute={navigateRoute}
        onAuthSuccess={(newSession) => {
          setSession(newSession);
          navigateRoute(newSession.role === 'VENDOR' ? '/vendor' : '/farmer');
        }}
      />
    );
  }
  if (route === '/admin' && session?.role !== 'ADMIN') {
    return (
      <PortalAuthPage
        initialRole="ADMIN"
        zones={zones}
        onNavigateRoute={navigateRoute}
        onAuthSuccess={(newSession) => {
          setSession(newSession);
          navigateRoute('/admin');
        }}
      />
    );
  }
  if (route === '/expert' && session?.role !== 'EXPERT') {
    return (
      <PortalAuthPage
        initialRole="EXPERT"
        zones={zones}
        onNavigateRoute={navigateRoute}
        onAuthSuccess={(newSession) => {
          setSession(newSession);
          navigateRoute('/expert');
        }}
      />
    );
  }

  const filteredOrders = searchQuery.trim()
    ? orders.filter(
      (o) =>
        o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.farmerPlot.toLowerCase().includes(searchQuery.toLowerCase())
    )
    : orders;

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#1A211C] flex flex-col font-sans">
      <TopBar
        role={role}
        onChangeRole={handleRoleChange}
        lang={lang}
        onChangeLang={setLang}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        backendOnline={backendOnline}
        onGoHome={() => navigateRoute('/')}
        onLogout={() => {
          saveSession(null);
          setSession(null);
          navigateRoute('/');
        }}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          role={role}
          lang={lang}
        />

        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <div className="max-w-[1440px] mx-auto">
            {activeTab === 'dashboard' && (
              <FarmerDashboard
                orders={filteredOrders}
                advisories={advisories}
                lang={lang}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'catalog' && (
              <CatalogBooking
                farmerId={session?.userId || 'usr_farmer_101'}
                products={products}
                zones={zones}
                onBookOrder={handleBookOrder}
              />
            )}
            {activeTab === 'orders' && (
              <OrdersTracking
                orders={filteredOrders}
                onUpdateOrderStatus={(id, status) => void handleUpdateOrderStatus(id, status)}
                onCapturePayment={(id) => void handleCapturePayment(id)}
              />
            )}
            {activeTab === 'advisory' && <AdvisoryView advisories={advisories} />}
            {activeTab === 'community' && (
              <CommunityForum
                posts={posts}
                role={role}
                onCreatePost={(t, b, tags) => void handleCreatePost(t, b, tags)}
                onAddComment={handleAddComment}
                onUpvote={(postId) =>
                  setPosts((prev) => {
                    const next = prev.map((p) =>
                      p.id === postId
                        ? {
                          ...p,
                          upvotes: p.upvotedByMe ? p.upvotes - 1 : p.upvotes + 1,
                          upvotedByMe: !p.upvotedByMe,
                        }
                        : p
                    );
                    saveCommunityMeta(next);
                    return next;
                  })
                }
                onToggleResolve={(postId) =>
                  setPosts((prev) => {
                    const next = prev.map((p) =>
                      p.id === postId ? { ...p, resolved: !p.resolved } : p
                    );
                    saveCommunityMeta(next);
                    return next;
                  })
                }
              />
            )}
            {activeTab === 'ai' && (
              <AiAssistant
                farmerId={session?.userId || ''}
                zoneId={session?.zoneId || ''}
                orders={orders}
              />
            )}
            {activeTab === 'vendor' && (
              <VendorPortal
                vendorId={vendorId}
                onChangeVendorId={(id) => {
                  setVendorId(id);
                  localStorage.setItem('agrirent_vendor_id', id);
                }}
                orders={orders}
                products={products}
                zones={zones}
                onUpdateOrderStatus={async (id, status) => {
                  await handleUpdateOrderStatus(id, status);
                }}
                onRegisterEquipment={handleRegisterEquipment}
              />
            )}
            {activeTab === 'admin' && (
              <AdminConsole
                products={products}
                zones={zones}
                orders={orders}
                onCreateZone={handleCreateZone}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
