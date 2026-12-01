import React, { useState } from 'react';
import { ArrowLeft, Award, ShieldCheck, Sprout, Wrench } from 'lucide-react';
import { UserRole, Zone } from '../types/agrirent';
import { AuthSession, backendApi } from '../services/api';
import { AppRoute } from './HomePage';

interface PortalAuthPageProps {
  initialRole: UserRole;
  zones: Zone[];
  onAuthSuccess: (session: AuthSession) => void;
  onNavigateRoute: (route: AppRoute) => void;
}

const ROLE_DETAILS: Record<
  UserRole,
  { label: string; title: string; description: string; icon: React.ReactNode }
> = {
  FARMER: {
    label: 'Farmer',
    title: 'Manage your fields and machinery bookings',
    description:
      'Schedule drones, tractors, harvesters, and soil tests in your local zone, and track every job from dispatch to completion.',
    icon: <Sprout className="w-4 h-4" strokeWidth={1.5} />,
  },
  VENDOR: {
    label: 'Vendor',
    title: 'Dispatch equipment and manage zone jobs',
    description:
      'Register equipment in your agro-climatic zone, manage live availability, and accept incoming farmer bookings.',
    icon: <Wrench className="w-4 h-4" strokeWidth={1.5} />,
  },
  ADMIN: {
    label: 'Admin',
    title: 'Configure catalog rates, zones, and approvals',
    description:
      'Create operational zones, map village pincodes, and manage equipment catalog and platform bookings.',
    icon: <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />,
  },
  EXPERT: {
    label: 'Agri-Expert',
    title: 'Advise farmers with verified guidance',
    description:
      'Respond to crop health and soil questions in the community forum with your verified agronomist profile.',
    icon: <Award className="w-4 h-4" strokeWidth={1.5} />,
  },
};

export const PortalAuthPage: React.FC<PortalAuthPageProps> = ({
  initialRole,
  zones,
  onAuthSuccess,
  onNavigateRoute,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [zoneId, setZoneId] = useState(zones[0]?.id || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeInfo = ROLE_DETAILS[selectedRole];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session =
        mode === 'login'
          ? await backendApi.login(phone.trim(), pin.trim(), selectedRole)
          : await backendApi.register(
              name.trim(),
              phone.trim(),
              pin.trim(),
              zoneId.trim() || zones[0]?.id || 'default_zone',
              selectedRole
            );
      onAuthSuccess(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#1A211C] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Scene Panel */}
      <div className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-[#182B1E] text-white flex-col justify-between p-10">
        <img
          src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1200&q=80"
          alt="Cultivated farmland"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#132218]/80 via-[#182B1E]/75 to-[#132218]/90" />

        <div className="relative z-10 flex items-center justify-between">
          <button
            onClick={() => onNavigateRoute('/')}
            className="flex items-center gap-2.5 text-sm font-medium text-white hover:text-[#D5E3CC] transition-colors cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-[#2E5E35] flex items-center justify-center">
              <Sprout className="w-4 h-4 text-white" strokeWidth={1.5} />
            </span>
            <span>AgriRent</span>
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs text-white/80 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-[#74B47C]" />
            PostgreSQL auth
          </span>
        </div>

        <div className="relative z-10 space-y-4 max-w-md">
          <div className="text-xs font-medium text-[#B8CEB1]">
            {activeInfo.label} workspace
          </div>
          <h2 className="text-3xl font-semibold leading-snug tracking-tight text-white">
            {activeInfo.title}
          </h2>
          <p className="text-sm text-white/75 leading-relaxed">
            {activeInfo.description}
          </p>
        </div>

        <div className="relative z-10 pt-6 border-t border-white/15 flex items-center justify-between text-xs text-white/65">
          <span>Live database authentication</span>
          <span className="font-mono">{zones.length} active zones</span>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <button
            onClick={() => onNavigateRoute('/')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#555C53] hover:text-[#1A211C] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            Back to home
          </button>
        </div>

        <div className="w-full max-w-md mx-auto py-8 space-y-6">
          {/* Header */}
          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold text-[#1A211C] tracking-tight">
              {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
            </h1>
            <p className="text-sm text-[#555C53]">
              {mode === 'login'
                ? 'Choose your role and enter your registered mobile number and PIN.'
                : 'Register manually with your mobile number and zone.'}
            </p>
          </div>

          {/* Role Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[#555C53]">Account type</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['FARMER', 'VENDOR', 'ADMIN', 'EXPERT'] as UserRole[]).map((role) => {
                const isSelected = selectedRole === role;
                const info = ROLE_DETAILS[role];
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => {
                      setSelectedRole(role);
                      setError(null);
                    }}
                    className={`h-10 px-3 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5E35]/40 ${
                      isSelected
                        ? 'bg-[#FFFFFF] border-[#2E5E35] text-[#1A211C] shadow-xs'
                        : 'bg-[#F0F0EB] border-[#E6E6DF] text-[#555C53] hover:bg-[#FFFFFF] hover:text-[#1A211C]'
                    }`}
                  >
                    <span className={isSelected ? 'text-[#2E5E35]' : 'text-[#70756D]'}>
                      {info.icon}
                    </span>
                    <span>{info.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Login / Register Switch */}
          <div className="grid grid-cols-2 p-1 rounded-lg bg-[#ECECE6] text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`h-8 rounded-md transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#FFFFFF] text-[#1A211C] shadow-xs'
                  : 'text-[#555C53] hover:text-[#1A211C]'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`h-8 rounded-md transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#FFFFFF] text-[#1A211C] shadow-xs'
                  : 'text-[#555C53] hover:text-[#1A211C]'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-[#F9EFEF] border border-[#EAD4D2] text-xs text-[#8C3A32]">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#555C53]">
                  {selectedRole === 'VENDOR' ? 'Business name' : 'Full name'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={selectedRole === 'VENDOR' ? 'e.g. Satnam Agro Hub' : 'Enter your name'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 text-sm text-[#1A211C] placeholder-[#70756D] focus:outline-none focus:border-[#2E5E35]"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#555C53]">Mobile number</label>
              <input
                type="tel"
                required
                placeholder="+919876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-10 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 text-sm font-mono tabular-nums text-[#1A211C] placeholder-[#70756D] focus:outline-none focus:border-[#2E5E35]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#555C53]">4-digit PIN</label>
              <input
                type="password"
                required
                placeholder="Enter 4-digit PIN"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full h-10 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 text-sm font-mono text-[#1A211C] placeholder-[#70756D] focus:outline-none focus:border-[#2E5E35]"
              />
            </div>

            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#555C53]">
                  Agro-climatic zone
                </label>
                {zones.length > 0 ? (
                  <select
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="w-full h-10 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 text-sm text-[#1A211C] focus:outline-none focus:border-[#2E5E35]"
                  >
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Zone ID (e.g. zone_punjab_central)"
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="w-full h-10 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 text-sm font-mono text-[#1A211C] placeholder-[#70756D] focus:outline-none focus:border-[#2E5E35]"
                  />
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-lg bg-[#2E5E35] hover:bg-[#254D2B] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5E35]/40"
            >
              {loading
                ? 'Connecting...'
                : mode === 'login'
                ? `Sign in as ${activeInfo.label}`
                : `Register as ${activeInfo.label}`}
            </button>
          </form>

          {selectedRole === 'VENDOR' && (
            <button
              type="button"
              onClick={() => onNavigateRoute('/vendor')}
              className="w-full h-10 rounded-lg bg-[#FFFFFF] hover:bg-[#F0F0EB] border border-[#E6E6DF] text-[#1A211C] text-xs font-medium transition-colors cursor-pointer"
            >
              Continue to Vendor Portal without signing in
            </button>
          )}
        </div>

        <div className="text-center lg:text-left text-xs text-[#70756D]">
          AgriRent platform • Real-time zone dispatch
        </div>
      </div>
    </div>
  );
};
