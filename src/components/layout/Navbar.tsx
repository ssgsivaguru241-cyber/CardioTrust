import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Plus,
  LogOut,
  User,
  ChevronDown,
  FlaskConical,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const ROUTE_TITLES: Array<{ match: string; title: string }> = [
  { match: '/app/dashboard', title: 'Clinical Overview' },
  { match: '/app/assessments/new', title: 'New Risk Assessment' },
  { match: '/app/results', title: 'Prediction Results' },
  { match: '/app/explainability', title: 'Explainable AI Workspace' },
  { match: '/app/history', title: 'Assessment History' },
  { match: '/app/settings', title: 'Profile & Settings' },
];

export interface NavbarProps {
  onOpenMobileMenu: () => void;
}

export function Navbar({ onOpenMobileMenu }: NavbarProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const currentRoute =
    ROUTE_TITLES.find((r) => location.pathname.startsWith(r.match))?.title ??
    'CardioTrust Workspace';

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-navy-950 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <h2 className="truncate text-sm font-semibold text-navy-950 sm:text-base">
            {currentRoute}
          </h2>
          <Badge variant="warning" size="sm" className="hidden sm:inline-flex">
            <FlaskConical className="h-3 w-3" />
            Demo / Mock Mode
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link to="/app/assessments/new" className="hidden sm:inline-flex">
          <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
            New Assessment
          </Button>
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left hover:bg-slate-50 transition-colors"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-900 text-xs font-semibold text-white">
              {user?.avatarInitials ?? 'CT'}
            </div>
            <div className="hidden md:block leading-tight">
              <p className="text-xs font-semibold text-navy-950">
                {user?.fullName ?? 'Demo Clinician'}
              </p>
              <p className="text-[11px] text-slate-500">
                {user?.organization ?? 'Research Workspace'}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {menuOpen && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setMenuOpen(false)}
              />
              <div
                role="menu"
                className="absolute right-0 z-30 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg"
              >
                <div className="border-b border-slate-100 px-3.5 py-2">
                  <p className="text-xs font-semibold text-navy-950 truncate">
                    {user?.fullName ?? 'Demo Clinician'}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {user?.email ?? 'demo@cardiotrust.org'}
                  </p>
                </div>

                <Link
                  to="/app/settings"
                  onClick={() => setMenuOpen(false)}
                  role="menuitem"
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  Profile & Settings
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  role="menuitem"
                  className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out (Demo)
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
