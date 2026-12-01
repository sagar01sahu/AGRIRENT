import React, { useState } from 'react';
import { Bell, Globe, Home, LogOut, Search, Sprout } from 'lucide-react';
import { Language, NotificationItem, UserRole } from '../types/agrirent';
import { TRANSLATIONS } from '../data/i18n';

interface TopBarProps {
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  backendOnline: boolean;
  onGoHome: () => void;
  onLogout?: () => void;
}

const ROLE_USERS: Record<UserRole, { name: string; subtitle: string }> = {
  FARMER: { name: 'Harpreet Singh', subtitle: 'Ludhiana Central • 35 Acres' },
  VENDOR: { name: 'Satnam Agro Hub', subtitle: 'KYC verified • 4 machines' },
  ADMIN: { name: 'Vikram Mehta', subtitle: 'Platform operations' },
  EXPERT: { name: 'Dr. Gurpreet Gill', subtitle: 'PAU agronomist' },
};

export const TopBar: React.FC<TopBarProps> = ({
  role,
  onChangeRole,
  lang,
  onChangeLang,
  searchQuery,
  onSearchChange,
  notifications,
  onMarkAllRead,
  backendOnline,
  onGoHome,
  onLogout,
}) => {
  const [showNotifs, setShowNotifs] = useState(false);
  const t = TRANSLATIONS[lang];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const headerTitle =
    role === 'VENDOR'
      ? t.vendorTitle
      : role === 'ADMIN'
      ? t.adminTitle
      : role === 'EXPERT'
      ? t.expertTitle
      : t.dashboardTitle;

  const user = ROLE_USERS[role];

  return (
    <header className="h-16 bg-[#FFFFFF] border-b border-[#E6E6DF] px-4 md:px-6 flex items-center justify-between gap-4 shrink-0 z-30">
      {/* Brand */}
      <div className="flex items-center gap-3 min-w-fit">
        <button
          onClick={onGoHome}
          title="Back to home"
          className="w-9 h-9 rounded-lg bg-[#F0F3EC] hover:bg-[#E5EAE0] border border-[#E1E6DC] flex items-center justify-center text-[#2E5E35] cursor-pointer transition-colors"
        >
          <Sprout className="w-4 h-4" strokeWidth={1.5} />
        </button>
        <div className="leading-tight">
          <div className="text-xs font-medium text-[#70756D] flex items-center gap-2">
            <span>{t.appTitle}</span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#555C53]">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  backendOnline ? 'bg-[#2E5E35]' : 'bg-[#B07A28]'
                }`}
              />
              {backendOnline ? 'Live API' : 'Local sync'}
            </span>
          </div>
          <div className="text-sm md:text-base font-semibold text-[#1A211C] tracking-tight">
            {headerTitle}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="hidden md:flex items-center flex-1 max-w-sm bg-[#F7F7F4] border border-[#E6E6DF] rounded-lg px-3 h-9">
        <Search className="w-4 h-4 text-[#70756D] mr-2 shrink-0" strokeWidth={1.5} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full bg-transparent text-sm text-[#1A211C] placeholder-[#70756D] focus:outline-none"
        />
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {/* Role Switcher */}
        <select
          aria-label="Switch role"
          value={role}
          onChange={(e) => onChangeRole(e.target.value as UserRole)}
          className="h-9 bg-[#F7F7F4] hover:bg-[#EFEFEA] border border-[#E6E6DF] rounded-lg px-2.5 text-xs font-medium text-[#1A211C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5E35]/40 cursor-pointer transition-colors"
        >
          <option value="FARMER">Farmer</option>
          <option value="VENDOR">Vendor</option>
          <option value="EXPERT">Agri-Expert</option>
          <option value="ADMIN">Admin</option>
        </select>

        {/* Language */}
        <div className="flex items-center gap-1.5 h-9 bg-[#F7F7F4] border border-[#E6E6DF] px-2.5 rounded-lg">
          <Globe className="w-4 h-4 text-[#70756D]" strokeWidth={1.5} />
          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => onChangeLang(e.target.value as Language)}
            className="bg-transparent text-xs font-medium text-[#1A211C] focus:outline-none cursor-pointer"
          >
            <option value="en">EN</option>
            <option value="hi">हिन्दी</option>
            <option value="pa">ਪੰਜਾਬੀ</option>
          </select>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifs((s) => !s)}
            className="relative w-9 h-9 rounded-lg text-[#555C53] hover:bg-[#F7F7F4] border border-transparent hover:border-[#E6E6DF] flex items-center justify-center cursor-pointer transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" strokeWidth={1.5} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#2E5E35]" />
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 mt-2 w-80 bg-[#FFFFFF] rounded-xl shadow-md border border-[#E6E6DF] p-4 z-50">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E6E6DF]">
                <span className="text-xs font-semibold text-[#1A211C]">
                  Notifications
                </span>
                <button
                  onClick={onMarkAllRead}
                  className="text-xs text-[#2E5E35] hover:underline font-medium cursor-pointer"
                >
                  Mark all read
                </button>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 rounded-lg text-xs border ${
                      n.read
                        ? 'bg-[#F7F7F4] border-[#E6E6DF]'
                        : 'bg-[#F0F3EC] border-[#D5DEC9]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-medium text-[#1A211C]">{n.title}</span>
                      <span className="font-mono text-[11px] text-[#70756D]">
                        {n.channel}
                      </span>
                    </div>
                    <p className="text-[#555C53]">{n.detail}</p>
                    <span className="font-mono text-[11px] text-[#70756D] mt-1 block">
                      {n.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Home & Logout */}
        <button
          onClick={onGoHome}
          title="Home"
          className="w-9 h-9 rounded-lg text-[#555C53] hover:bg-[#F7F7F4] border border-transparent hover:border-[#E6E6DF] flex items-center justify-center cursor-pointer transition-colors"
        >
          <Home className="w-4 h-4" strokeWidth={1.5} />
        </button>
        {onLogout && role !== 'VENDOR' && (
          <button
            onClick={onLogout}
            title="Sign out"
            className="w-9 h-9 rounded-lg text-[#8C3A32] hover:bg-[#F9EFEF] border border-transparent hover:border-[#EAD4D2] flex items-center justify-center cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.5} />
          </button>
        )}

        {/* User */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-[#E6E6DF]">
          <div className="w-8 h-8 rounded-full bg-[#2E5E35] text-white font-medium text-xs flex items-center justify-center">
            {user.name
              .split(' ')
              .map((w) => w[0])
              .slice(0, 2)
              .join('')}
          </div>
          <div className="hidden lg:block leading-tight">
            <div className="text-xs font-medium text-[#1A211C]">{user.name}</div>
            <div className="text-[11px] text-[#70756D]">{user.subtitle}</div>
          </div>
        </div>
      </div>
    </header>
  );
};
