import React, { useState } from 'react';
import {
  Leaf,
  ScanSearch,
  Sprout,
  FlaskConical,
  MessageCircle,
  Settings,
  Info,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { AppTab } from '../types';
import { Auth } from './Auth';
import { ShareButton } from './ShareButton';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  headerSlot?: React.ReactNode;
}

const navigation: {
  id: AppTab;
  label: string;
  description: string;
  icon: React.ElementType;
  group: 'workspace' | 'account';
}[] = [
  {
    id: 'disease',
    label: 'Plant Diagnosis',
    description: 'Detect crop diseases',
    icon: ScanSearch,
    group: 'workspace',
  },
  {
    id: 'crop',
    label: 'Crop Advisory',
    description: 'Find suitable crops',
    icon: Sprout,
    group: 'workspace',
  },
  {
    id: 'fertilizer',
    label: 'Fertilizer Guide',
    description: 'Nutrient management',
    icon: FlaskConical,
    group: 'workspace',
  },
  {
    id: 'chat',
    label: 'AI Assistant',
    description: 'Ask BHOOMI AI',
    icon: MessageCircle,
    group: 'workspace',
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Preferences and account',
    icon: Settings,
    group: 'account',
  },
  {
    id: 'about',
    label: 'About BHOOMI',
    description: 'Platform information',
    icon: Info,
    group: 'account',
  },
];

const pageTitles: Record<AppTab, string> = {
  disease: 'Plant Diagnosis',
  crop: 'Crop Advisory',
  fertilizer: 'Fertilizer Management',
  chat: 'AI Agricultural Assistant',
  settings: 'Settings',
  about: 'About BHOOMI',
};

const pageDescriptions: Record<AppTab, string> = {
  disease: 'Identify plant health issues with artificial intelligence.',
  crop: 'Discover crops suited to your soil and growing conditions.',
  fertilizer: 'Explore fertilizer recommendations for healthier crops.',
  chat: 'Get agricultural guidance through an intelligent conversation.',
  settings: 'Manage your preferences and application experience.',
  about: 'Learn more about the BHOOMI AI platform.',
};

export const Layout: React.FC<LayoutProps> = ({
  children,
  activeTab,
  setActiveTab,
  headerSlot,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const workspaceItems = navigation.filter(
    (item) => item.group === 'workspace'
  );

  const accountItems = navigation.filter(
    (item) => item.group === 'account'
  );

  const navigate = (tab: AppTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const renderNavItem = (
    item: (typeof navigation)[number],
    mobile = false
  ) => {
    const Icon = item.icon;
    const active = activeTab === item.id;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => navigate(item.id)}
        title={collapsed && !mobile ? item.label : undefined}
        aria-current={active ? 'page' : undefined}
        className={`group flex w-full items-center gap-3 rounded-xl text-left transition-all duration-200 ${
          mobile ? 'px-3 py-3' : 'px-3 py-3'
        } ${
          active
            ? 'bg-white/12 text-white shadow-sm'
            : 'text-[#a9b9ad] hover:bg-white/[0.07] hover:text-white'
        } ${collapsed && !mobile ? 'justify-center' : ''}`}
      >
        <Icon
          size={19}
          strokeWidth={active ? 2.3 : 1.8}
          className={`shrink-0 ${
            active ? 'text-[#b9d9b7]' : 'text-current'
          }`}
        />

        {(!collapsed || mobile) && (
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold tracking-[0.01em]">
              {item.label}
            </span>
            {!mobile && (
              <span className="mt-0.5 block text-[10px] text-white/40">
                {item.description}
              </span>
            )}
          </span>
        )}

        {active && (!collapsed || mobile) && (
          <span className="h-1.5 w-1.5 rounded-full bg-[#b9d9b7]" />
        )}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#f5f6f1] text-[#183b2b]">
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col bg-[#123b2a] text-white transition-[width] duration-300 lg:flex ${
          collapsed ? 'w-[84px]' : 'w-[264px]'
        }`}
      >
        <div
          className={`flex h-[82px] shrink-0 items-center border-b border-white/10 ${
            collapsed ? 'justify-center px-3' : 'justify-between px-6'
          }`}
        >
          <button
            type="button"
            onClick={() => navigate('disease')}
            className="flex items-center gap-3"
            aria-label="BHOOMI AI home"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#d6a85f] text-[#123b2a] shadow-lg">
              <Leaf size={23} strokeWidth={2.3} />
            </span>

            {!collapsed && (
              <span className="text-left">
                <span className="block font-['Manrope'] text-[19px] font-extrabold tracking-[-0.06em]">
                  BHOOMI<span className="text-[#d6a85f]">.</span>
                </span>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.22em] text-[#a9b9ad]">
                  Agricultural Intelligence
                </span>
              </span>
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-7">
          {!collapsed && (
            <p className="mb-3 px-3 text-[9px] font-bold uppercase tracking-[0.2em] text-white/35">
              Workspace
            </p>
          )}

          <nav className="space-y-1" aria-label="Workspace navigation">
            {workspaceItems.map((item) => renderNavItem(item))}
          </nav>

          <div className="my-7 border-t border-white/10" />

          {!collapsed && (
            <p className="mb-3 px-3 text-[9px] font-bold uppercase tracking-[0.2em] text-white/35">
              Preferences
            </p>
          )}

          <nav className="space-y-1" aria-label="Account navigation">
            {accountItems.map((item) => renderNavItem(item))}
          </nav>
        </div>

        <div className="shrink-0 border-t border-white/10 p-3">
          {!collapsed && (
            <div className="mb-3 rounded-xl border border-white/10 bg-white/[0.05] p-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#9acb91]" />
                <span className="text-[10px] font-semibold text-[#c4d5c7]">
                  BHOOMI AI Workspace
                </span>
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-white/40">
                Intelligent insights for better agriculture.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-3 text-white/50 transition-colors hover:bg-white/[0.07] hover:text-white"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <>
                <PanelLeftClose size={18} />
                <span className="text-xs font-medium">Collapse sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Desktop workspace */}
      <div
        className={`hidden min-h-screen flex-col transition-[margin] duration-300 lg:flex ${
          collapsed ? 'ml-[84px]' : 'ml-[264px]'
        }`}
      >
        <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-[#e4e9e1] bg-white/90 px-8 backdrop-blur-xl xl:px-10">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.19em] text-[#849187]">
              BHOOMI AI / Workspace
            </p>
            <h1 className="mt-1 font-['Manrope'] text-[19px] font-bold tracking-tight text-[#183b2b]">
              {pageTitles[activeTab]}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <ShareButton className="rounded-xl px-3 py-2 text-sm font-semibold text-[#55715d] transition-colors hover:bg-[#eef2ec] hover:text-[#24543b]" />
            <div className="h-8 w-px bg-[#e4e9e1]" />
            {headerSlot ?? <Auth />}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] flex-1 px-6 py-8 xl:px-10 xl:py-10">
          <div className="mb-7">
            <p className="max-w-2xl text-sm leading-relaxed text-[#718075]">
              {pageDescriptions[activeTab]}
            </p>
          </div>
          {children}
        </main>

        <footer className="border-t border-[#e4e9e1] bg-white/70 px-8 py-5 xl:px-10">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[11px] text-[#89958b]">
              © {new Date().getFullYear()} BHOOMI AI. Intelligent agriculture.
            </p>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#55715d] hover:text-[#24543b]"
            >
              About the platform <ArrowUpRight size={13} />
            </button>
          </div>
        </footer>
      </div>

      {/* Mobile application */}
      <div className="min-h-screen pb-[82px] lg:hidden">
        <header className="sticky top-0 z-40 flex h-[68px] items-center justify-between border-b border-[#e4e9e1] bg-white/95 px-4 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => navigate('disease')}
            className="flex items-center gap-2.5"
            aria-label="BHOOMI AI home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#123b2a] text-[#d6a85f]">
              <Leaf size={20} />
            </span>
            <span className="text-left">
              <span className="block font-['Manrope'] text-[17px] font-extrabold tracking-[-0.06em] text-[#183b2b]">
                BHOOMI<span className="text-[#d6a85f]">.</span>
              </span>
              <span className="block text-[8px] font-bold uppercase tracking-[0.16em] text-[#849187]">
                AI Agriculture
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2">
            {headerSlot ?? <Auth />}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((value) => !value)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e4e9e1] text-[#45634d]"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <div className="fixed inset-x-0 top-[68px] z-50 border-b border-[#e4e9e1] bg-white p-4 shadow-xl">
            <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#89958b]">
              All workspaces
            </p>
            <div className="grid grid-cols-2 gap-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`flex items-center gap-2 rounded-xl border p-3 text-left ${
                      active
                        ? 'border-[#b9cdb9] bg-[#eef4ed] text-[#24543b]'
                        : 'border-[#e8eee7] text-[#647369]'
                    }`}
                  >
                    <Icon size={17} />
                    <span className="text-xs font-semibold">{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 border-t border-[#edf0eb] pt-3">
              <ShareButton className="w-full justify-center rounded-xl bg-[#f5f6f1] px-3 py-2.5 text-sm font-semibold text-[#45634d]" showText />
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
          <div className="mb-5">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#849187]">
              BHOOMI AI / Workspace
            </p>
            <h1 className="mt-1 font-['Manrope'] text-[21px] font-extrabold tracking-tight text-[#183b2b]">
              {pageTitles[activeTab]}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[#718075]">
              {pageDescriptions[activeTab]}
            </p>
          </div>
          {children}
        </main>

        <nav
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e4e9e1] bg-white/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl"
          aria-label="Mobile navigation"
        >
          <div className="mx-auto grid max-w-lg grid-cols-5">
            {[
              { id: 'disease' as AppTab, label: 'Diagnose', icon: ScanSearch },
              { id: 'crop' as AppTab, label: 'Crops', icon: Sprout },
              { id: 'fertilizer' as AppTab, label: 'Fertilizer', icon: FlaskConical },
              { id: 'chat' as AppTab, label: 'Assistant', icon: MessageCircle },
              { id: 'settings' as AppTab, label: 'Settings', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                    active ? 'text-[#24543b]' : 'text-[#9aa59c]'
                  }`}
                >
                  <Icon size={19} strokeWidth={active ? 2.4 : 1.8} />
                  <span className="text-[9px] font-bold">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};
