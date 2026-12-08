import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut, LogIn, ChevronDown } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { logout, reset } from '../store/authSlice';
import type { RootState, AppDispatch } from '../store';
import { IndustrialTrainingModal } from '../components/IndustrialTrainingModal';
import { SignUpChoiceModal } from '../components/SignUpChoiceModal';
import { TickerBanner } from '../components/TickerBanner';

interface NavLink {
  label: string;
  path: string;
}

interface NavItem {
  name: string;
  path: string;
  items?: NavLink[];
}

const employerLinks: NavLink[] = [
  { label: 'Our Services', path: '/services' },
  { label: 'Contact Us', path: '/contact?type=employer' },
];

const navItems: NavItem[] = [
  { name: 'About', path: '/about' },
  { name: 'Services', path: '/services' },
  {
    name: 'CAs',
    path: '/jobs',
    items: [
      { label: 'CA Jobs', path: '/jobs' },
      { label: 'CA Campus', path: '/ca-campus' },
      { label: 'Research', path: '/placement-results' },
    ],
  },
  { name: 'CA‑IT', path: '/ca-it' },
  { name: 'Contact', path: '/contact' },
];

const aboutMark = (
  <img src="/fast-careers-mark.svg" alt="" width={24} height={24} className="size-6 shrink-0 rounded-full bg-white object-contain p-px" />
);

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileItem, setExpandedMobileItem] = useState<string | null>(null);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [industrialModalOpen, setIndustrialModalOpen] = useState(false);
  const [signUpModalOpen, setSignUpModalOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 15);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const root = document.documentElement;
    const updateHeaderHeight = () => {
      root.style.setProperty('--site-header-height', `${header.offsetHeight}px`);
    };
    const observer = new ResizeObserver(updateHeaderHeight);
    updateHeaderHeight();
    observer.observe(header);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--site-header-height');
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    setSignUpModalOpen(false);
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  // Close dropdowns on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveDropdown(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const onLogout = () => {
    dispatch(logout());
    dispatch(reset());
    navigate('/');
    setMobileMenuOpen(false);
  };

  const renderDropdown = (name: string, items: NavLink[], alignRight = false, routeActive = false) => {
    const open = activeDropdown === name;
    return (
      <div
        key={name}
        className="relative"
        onPointerEnter={event => {
          if (event.pointerType === 'mouse') setActiveDropdown(name);
        }}
        onPointerLeave={event => {
          if (event.pointerType === 'mouse') setActiveDropdown(null);
        }}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setActiveDropdown(null);
        }}
        onKeyDown={event => {
          if (event.key === 'Escape' && open) event.currentTarget.querySelector('button')?.focus();
        }}
      >
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            setMobileMenuOpen(false);
            setActiveDropdown(name);
          }}
          className={`rounded-full font-medium transition-colors cursor-pointer ${alignRight
            ? 'border border-slate-300 px-2.5 py-1.5 text-xs lg:px-4 lg:py-2 lg:text-sm'
            : 'px-3 py-1.5 text-[15px] xl:px-4 xl:text-base'} ${open || routeActive
            ? 'bg-[#191C1F] text-white'
            : 'text-slate-800 hover:bg-slate-100'}`}
        >
          {name}
        </button>
        {open && (
          <div className={`absolute top-full z-50 w-44 pt-2 ${alignRight ? 'right-0' : 'left-0'}`}>
            <ul className="rounded-xl border border-slate-200 bg-white p-2 text-sm shadow-lg">
              {items.map(item => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => setActiveDropdown(null)}
                    className="block rounded-lg px-3 py-2 text-slate-800 hover:bg-slate-100 focus-visible:bg-slate-100"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <header
      ref={headerRef}
      onMouseLeave={() => setActiveDropdown(null)}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 bg-white border-b border-slate-200/90 ${
        isScrolled ? 'shadow-sm' : ''
      }`}
    >
      <TickerBanner onOpenIndustrialTraining={() => setIndustrialModalOpen(true)} />
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${isScrolled ? 'py-2' : 'py-2.5'}`}>
        <div className="flex justify-between items-center h-12">
          <Link to="/" className="shrink-0">
            <img src="/logo.png" alt="FAST Careers" width={459} height={197} className="h-10 sm:h-12 w-auto object-contain" />
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden lg:flex items-center space-x-1.5">
            {navItems.map((link) => {
              const isRouteActive =
                location.pathname === link.path || (link.path !== '/' && location.pathname.startsWith(link.path));
              const isHighlighted = !activeDropdown && isRouteActive;
              if (link.items) return renderDropdown(link.name, link.items, false, isHighlighted);

                return (
                <Link
                  key={link.name}
                  to={link.path}
                  onMouseEnter={() => setActiveDropdown(null)}
                  className={`inline-flex items-center gap-1.5 px-3 xl:px-4 py-1.5 rounded-full text-[15px] xl:text-base font-medium transition-all ${
                    isHighlighted
                      ? 'bg-[#191C1F] text-white'
                      : 'text-[#111827] hover:bg-slate-100'
                  }`}
                >
                  {link.name}
                  {link.path === '/about' && aboutMark}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Auth/Actions */}
          <div className="hidden lg:flex items-center space-x-2.5">
            {user ? (
              <div className="flex items-center gap-2.5">
                <Link
                  to={user.role === 'candidate' ? '/candidate/dashboard' : `/${user.role}/dashboard`}
                  className="flex items-center gap-1.5 text-sm font-medium text-slate-800 hover:text-blue-600 transition-colors px-3.5 py-1.5 rounded-full hover:bg-slate-100"
                >
                  <LayoutDashboard size={16} className="text-blue-600" />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={onLogout}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-rose-600 px-3.5 py-1.5 rounded-full border border-slate-300 hover:border-rose-300 hover:bg-rose-50 transition-all cursor-pointer"
                >
                  <LogOut size={14} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-800 hover:bg-slate-100 px-4 py-2 rounded-full transition-all"
                >
                  Log in
                </Link>

                <button
                  type="button"
                  onClick={() => setSignUpModalOpen(true)}
                  className="text-sm font-medium text-white bg-[#191C1F] hover:bg-slate-800 px-5 py-2 rounded-full shadow-xs transition-all cursor-pointer"
                >
                  Sign up
                </button>
                {renderDropdown('Employer', employerLinks, true)}
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-2">
            {!user && (
              <button
                type="button"
                onClick={() => setSignUpModalOpen(true)}
                className="text-xs font-medium text-white bg-[#191C1F] hover:bg-slate-800 px-3.5 py-1.5 rounded-full cursor-pointer"
              >
                Sign up
              </button>
            )}
            {!user && renderDropdown('Employer', employerLinks, true)}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-800 p-1.5 rounded-lg hover:bg-slate-100 transition-colors focus:outline-none cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 shadow-xl absolute w-full left-0 top-full flex flex-col px-5 py-5 space-y-2 z-50 max-h-[80vh] overflow-y-auto">
          {navItems.map((link) => {
            const isExpanded = expandedMobileItem === link.name;
            if (!link.items) {
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-1.5 text-sm font-medium px-3 py-2.5 rounded-lg text-slate-800 hover:bg-slate-50"
                >
                  {link.name}
                  {link.path === '/about' && aboutMark}
                </Link>
              );
            }

            return (
              <div key={link.name} className="border-b border-slate-100 pb-1">
                <button
                  type="button"
                  onClick={() => setExpandedMobileItem(isExpanded ? null : link.name)}
                  aria-expanded={isExpanded}
                  className="w-full flex items-center justify-between text-sm font-medium px-3 py-2.5 rounded-lg text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  <span>{link.name}</span>
                  <ChevronDown
                    size={16}
                    className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                  />
                </button>
                {isExpanded && (
                  <div className="mt-1 space-y-1.5 rounded-xl bg-slate-50/70 py-2 pl-5 pr-2">
                    {link.items.map(item => (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className="block py-1 text-sm text-slate-700 hover:text-blue-700"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <div className="pt-3 flex flex-col space-y-2">
            {user ? (
              <>
                <Link
                  to={user.role === 'candidate' ? '/candidate/dashboard' : `/${user.role}/dashboard`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 text-sm font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-full py-2.5"
                >
                  <LayoutDashboard size={16} className="text-blue-600" />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={onLogout}
                  className="flex items-center justify-center gap-2 text-sm font-medium text-rose-600 border border-rose-200 bg-rose-50 rounded-full py-2.5 cursor-pointer"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-full py-2.5"
                >
                  <LogIn size={15} />
                  <span>Log in</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setSignUpModalOpen(true);
                  }}
                  className="flex items-center justify-center gap-1.5 text-sm font-medium text-white bg-[#191C1F] hover:bg-slate-800 rounded-full py-2.5 cursor-pointer"
                >
                  <span>Sign up</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sign Up Choice Modal */}
      <SignUpChoiceModal
        isOpen={signUpModalOpen}
        onClose={() => setSignUpModalOpen(false)}
        onSelectIndustrial={() => setIndustrialModalOpen(true)}
      />

      {/* Industrial Training Form Modal */}
      <IndustrialTrainingModal
        isOpen={industrialModalOpen}
        onClose={() => setIndustrialModalOpen(false)}
      />
    </header>
  );
};
