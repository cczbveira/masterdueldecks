import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Search, Layers, Heart, Menu, X, LogOut, LogIn } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../hooks/useAuth';
import { auth } from '../../lib/firebase';
import { Button } from '../ui/Button';

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, profile } = useAuth();

  const links = [
    { name: 'Discover', href: '/', icon: Home },
    { name: 'Search', href: '/search', icon: Search },
    { name: 'Deck Builder', href: '/decks', icon: Layers },
    { name: 'Favorites', href: '/favorites', icon: Heart },
  ];

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  return (
    <>
      <div className="md:hidden flex items-center justify-between p-4 border-b border-border bg-background z-50 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center text-black font-bold">
            Ψ
          </div>
          <span className="font-serif font-bold tracking-wide uppercase">Duel Vault</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 -mr-2">
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-background/95 backdrop-blur-sm pt-20 px-4">
          <nav className="flex flex-col gap-2">
            {links.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-medium transition-colors',
                  location.pathname === link.href
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted hover:text-text hover:bg-surface'
                )}
              >
                <link.icon size={18} />
                {link.name}
              </Link>
            ))}

            {user ? (
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-medium text-red-400 hover:bg-red-900/20"
              >
                <LogOut size={18} />
                Sign Out
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-lg font-medium text-primary hover:bg-primary/10"
              >
                <LogIn size={18} />
                Sign In
              </Link>
            )}
          </nav>
        </div>
      )}

      <aside className="hidden md:flex flex-col w-64 border-r border-border h-screen bg-panel sticky top-0 flex-shrink-0">
        <div className="p-6 flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-black font-bold text-sm shadow-[0_0_10px_rgba(212,175,55,0.4)]">
            Ψ
          </div>
          <span className="font-serif font-bold text-xl tracking-tight text-white uppercase">Duel <span className="text-primary">Vault</span></span>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {links.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors border-l-2',
                location.pathname === link.href
                  ? 'bg-primary/10 text-primary-light border-primary'
                  : 'text-muted hover:text-white hover:bg-white/5 border-transparent'
              )}
            >
              <link.icon size={18} />
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="p-4 mt-auto">
          {user ? (
            <div className="p-4 rounded-xl bg-surface border border-border-subtle shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center text-primary font-bold text-lg font-serif border border-primary/30">
                  {profile?.username?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <div className="text-sm font-bold text-white truncate">{profile?.username || 'Duelist'}</div>
                  <div className="text-[10px] text-muted truncate">{user.email}</div>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
                className="w-full justify-start gap-2 text-red-400 hover:text-red-300 hover:bg-red-900/20"
              >
                <LogOut size={14} />
                Sign Out
              </Button>
            </div>
          ) : (
            <Link to="/login">
              <Button className="w-full gap-2">
                <LogIn size={16} />
                Duelist Sign In
              </Button>
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
