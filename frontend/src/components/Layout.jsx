import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Building2, LogOut, Menu, X, FileText } from 'lucide-react';
import { Button } from './ui/button';
import { UserContext } from './ProtectedRoute';
import { toast } from 'sonner';
import { useContext, useState } from 'react';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;

export default function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useContext(UserContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch(`${BACKEND_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/tasks', icon: CheckSquare, label: 'Tasks' },
    { path: '/companies', icon: Building2, label: 'Companies' },
    { path: '/templates', icon: FileText, label: 'Templates' },
  ];

  const closeMobileMenu = () => setMobileMenuOpen(false);
  const userLabel = user?.name || user?.email;
  const userInitial = userLabel?.charAt(0).toUpperCase() || 'U';

  return (
    <div className="min-h-screen md:block">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between border-b border-border bg-background px-4">
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="text-xl font-heading font-bold text-foreground">TaskSphere</span>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="h-10 w-10 p-0 text-muted-foreground hover:text-foreground"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          data-testid="mobile-menu-toggle"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </Button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[250px] flex-col border-r border-border bg-background md:flex">
        <div className="border-b border-border px-6 py-5">
          <Link to="/dashboard" className="font-heading text-xl font-bold text-foreground">
            TaskSphere
          </Link>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 space-y-1 px-3 py-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                data-testid={`nav-${item.label.toLowerCase()}`}
                className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${isActive
                    ? 'bg-accent text-primary'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-border p-4">
          {userLabel && (
            <div className="mb-3 flex min-w-0 items-center gap-3 px-2 py-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-primary">
                {userInitial}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{user.name || user.email}</p>
                {user.name && user.email && (
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                )}
              </div>
            </div>
          )}
          <Button
            data-testid="logout-button"
            onClick={handleLogout}
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-foreground/30"
          onClick={closeMobileMenu}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        aria-label="Mobile navigation"
        className={`md:hidden fixed top-16 bottom-0 left-0 z-40 flex w-64 max-w-[85vw] flex-col border-r border-border bg-background transition-transform duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeMobileMenu}
                aria-current={isActive ? 'page' : undefined}
                data-testid={`mobile-nav-${item.label.toLowerCase()}`}
                className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${isActive
                    ? 'bg-accent text-primary'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-border p-4">
          {userLabel && (
            <div className="mb-3 flex min-w-0 items-center gap-3 px-2 py-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-primary">
                {userInitial}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{user.name || user.email}</p>
                {user.name && user.email && (
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                )}
              </div>
            </div>
          )}
          <Button
            data-testid="mobile-logout-button"
            onClick={handleLogout}
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 bg-background-secondary pt-16 md:ml-[250px] md:pt-0">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
