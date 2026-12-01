import React from 'react';
import {
  Bot,
  CloudSun,
  Home,
  MessageSquare,
  PackageCheck,
  ShieldCheck,
  Tractor,
  Wrench,
} from 'lucide-react';
import { Language, UserRole } from '../types/agrirent';
import { TRANSLATIONS } from '../data/i18n';

export type NavTab =
  | 'dashboard'
  | 'catalog'
  | 'orders'
  | 'advisory'
  | 'community'
  | 'ai'
  | 'vendor'
  | 'admin';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  role: UserRole;
  lang: Language;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  role,
  lang,
}) => {
  const t = TRANSLATIONS[lang];

  const items: { id: NavTab; label: string; icon: React.ReactNode; roles: UserRole[] }[] = [
    { id: 'dashboard', label: t.navDashboard, icon: <Home className="w-4 h-4" strokeWidth={1.5} />, roles: ['FARMER'] },
    { id: 'catalog', label: t.navCatalog, icon: <Tractor className="w-4 h-4" strokeWidth={1.5} />, roles: ['FARMER'] },
    { id: 'orders', label: t.navOrders, icon: <PackageCheck className="w-4 h-4" strokeWidth={1.5} />, roles: ['FARMER'] },
    { id: 'advisory', label: t.navAdvisory, icon: <CloudSun className="w-4 h-4" strokeWidth={1.5} />, roles: ['FARMER'] },
    { id: 'community', label: t.navCommunity, icon: <MessageSquare className="w-4 h-4" strokeWidth={1.5} />, roles: ['FARMER', 'EXPERT', 'ADMIN'] },
    { id: 'ai', label: t.navAi, icon: <Bot className="w-4 h-4" strokeWidth={1.5} />, roles: ['FARMER'] },
    { id: 'vendor', label: t.navVendorQueue, icon: <Wrench className="w-4 h-4" strokeWidth={1.5} />, roles: ['VENDOR', 'ADMIN'] },
    { id: 'admin', label: t.navAdminConsole, icon: <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />, roles: ['ADMIN'] },
  ];

  const visibleItems = items.filter((item) => item.roles.includes(role));

  return (
    <aside className="w-16 md:w-60 bg-[#FFFFFF] border-r border-[#E6E6DF] flex flex-col py-4 px-2 md:px-4 gap-1 shrink-0 z-20">
      <div className="hidden md:block px-2 pb-2 text-xs font-medium text-[#70756D]">
        Workspace
      </div>
      {visibleItems.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelectTab(item.id)}
            title={item.label}
            className={`w-full h-9 px-2.5 rounded-lg flex items-center justify-center md:justify-start gap-2.5 text-sm transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5E35]/40 ${
              isActive
                ? 'bg-[#F0F3EC] text-[#1A211C] font-medium border border-[#E1E6DC]'
                : 'text-[#555C53] hover:bg-[#F7F7F4] hover:text-[#1A211C] font-normal border border-transparent'
            }`}
          >
            <span className={`w-4 h-4 flex items-center justify-center shrink-0 ${isActive ? 'text-[#2E5E35]' : 'text-[#70756D]'}`}>
              {item.icon}
            </span>
            <span className="hidden md:inline truncate">{item.label}</span>
          </button>
        );
      })}
    </aside>
  );
};
