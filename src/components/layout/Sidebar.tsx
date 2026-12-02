import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardPlus,
  BrainCircuit,
  History,
  Settings,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { BrandLogo } from '@/components/ui/BrandLogo';

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    to: '/app/dashboard',
    icon: <LayoutDashboard className="h-4.5 w-4.5 shrink-0" />,
  },
  {
    label: 'New Assessment',
    to: '/app/assessments/new',
    icon: <ClipboardPlus className="h-4.5 w-4.5 shrink-0" />,
  },
  {
    label: 'Explainable AI',
    to: '/app/explainability',
    icon: <BrainCircuit className="h-4.5 w-4.5 shrink-0" />,
  },
  {
    label: 'Assessment History',
    to: '/app/history',
    icon: <History className="h-4.5 w-4.5 shrink-0" />,
  },
  {
    label: 'Profile & Settings',
    to: '/app/settings',
    icon: <Settings className="h-4.5 w-4.5 shrink-0" />,
  },
];

export interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const renderNavLinks = (collapsed: boolean) => (
    <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Workspace navigation">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onCloseMobile}
          title={collapsed ? item.label : undefined}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150',
              isActive
                ? 'bg-teal-600/15 text-teal-300 border border-teal-500/25'
                : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent',
              collapsed && 'justify-center px-2'
            )
          }
        >
          {item.icon}
          {!collapsed && <span className="truncate">{item.label}</span>}
        </NavLink>
      ))}
    </nav>
  );

  const renderFooter = (collapsed: boolean) => (
    <div className="border-t border-slate-800/80 p-3 space-y-2">
      {!collapsed && (
        <div className="rounded-xl border border-slate-800 bg-navy-900/70 px-3 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-400">
              Phase 1 UI
            </span>
            <span className="h-2 w-2 rounded-full bg-amber-400" />
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Mock service layer active. FastAPI + PyTorch integration pending.
          </p>
        </div>
      )}

      <Link
        to="/"
        className={cn(
          'flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 hover:bg-white/5 hover:text-white transition-colors',
          collapsed && 'justify-center px-2'
        )}
        title="View Public Landing Page"
      >
        <ExternalLink className="h-4 w-4 shrink-0" />
        {!collapsed && <span>Public Overview</span>}
      </Link>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col lg:shrink-0 bg-navy-950 text-white border-r border-slate-800 transition-all duration-200',
          isCollapsed ? 'lg:w-[76px]' : 'lg:w-64'
        )}
      >
        <div
          className={cn(
            'flex h-16 items-center border-b border-slate-800/80 px-4',
            isCollapsed ? 'justify-center' : 'justify-between'
          )}
        >
          <Link to="/app/dashboard" aria-label="CardioTrust Dashboard">
            <BrandLogo collapsed={isCollapsed} tone="light" />
          </Link>
          {!isCollapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {isCollapsed && (
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {renderNavLinks(isCollapsed)}
        {renderFooter(isCollapsed)}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-navy-950 text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
              <Link
                to="/app/dashboard"
                onClick={onCloseMobile}
                aria-label="CardioTrust Dashboard"
              >
                <BrandLogo tone="light" />
              </Link>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(false)}
            {renderFooter(false)}
          </aside>
        </div>
      )}
    </>
  );
}
