import { Menu, Plus, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '@/context/AppContext';
import { hasPermission } from '@/lib/rbac';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { NationalEmblem } from './NationalEmblem';

interface HeaderProps {
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

export function Header({ mobileMenuOpen, onToggleMobileMenu }: HeaderProps) {
  const { role } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate();
  const canScan = hasPermission(role, 'canScan');

  const navLinks = [
    { to: '/', label: 'Dashboard' },
    { to: '/scan', label: 'Scan' },
    { to: '/history', label: 'Registry' },
    ...(role === 'ADMIN' ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  return (
    <header className="no-print sticky top-0 z-40 bg-white border-b border-[#E2E8F0]">
      {/* Tricolor strip */}
      <div className="grid grid-cols-3 h-1 w-full" aria-hidden="true">
        <div className="bg-[#FF9933]" />
        <div className="bg-white border-y border-slate-100" />
        <div className="bg-[#138808]" />
      </div>

      {/* Strict 3-zone top bar */}
      <div className="flex items-center justify-between gap-8 px-4 lg:px-6 h-16">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 rounded-md text-[#1E293B] hover:bg-slate-100 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link
            to="/"
            className="flex items-center gap-2.5 text-[#0B2545] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066CC] rounded"
          >
            <NationalEmblem className="w-7 h-7 text-[#0B2545] shrink-0" />
            <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0">
              LegalMetrology Guard
            </span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
          {navLinks.map((link) => {
            const active =
              link.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors',
                  active
                    ? 'text-[#0B2545] border-[#0B2545]'
                    : 'text-[#64748B] border-transparent hover:text-[#0B2545]'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <Button
            variant="primary"
            size="sm"
            disabled={!canScan}
            title={canScan ? 'Start new package compliance inspection' : 'Viewer role is read-only'}
            onClick={() => navigate('/scan')}
          >
            <Plus className="w-4 h-4" />
            <span>New Inspection</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
