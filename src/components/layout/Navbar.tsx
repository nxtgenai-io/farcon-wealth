import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RoutePath } from '@/types';
import { NAV_SEARCH_ITEMS, PRIMARY_NAV } from '@/content/site/nav';
import { ServiceShowcase } from '@/components/sections/ServiceShowcase';
import { BrandLockup } from '@/components/layout/BrandLockup';
import { FARCON_CONFIG } from '@/content/site/config';
import { ChevronDown, Menu, Search, X } from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  navigate: (path: RoutePath) => void;
  onOpenConsultation: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, navigate, onOpenConsultation }) => {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [dropOpen, setDropOpen] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuSub, setMenuSub] = useState<string | null>(null);
  const [compact, setCompact] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
    setDropOpen(null);
    setMoreOpen(false);
    setMenuSub(null);
  }, [currentPath]);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const header = document.querySelector('.fw-header');
    if (!header) return undefined;
    const sync = () => {
      document.documentElement.style.setProperty('--fw-header-h', `${header.getBoundingClientRect().height}px`);
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(header);
    return () => observer.disconnect();
  }, [compact]);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const root = drawerRef.current;
    const previous = document.activeElement as HTMLElement | null;
    const items = () => Array.from(root?.querySelectorAll<HTMLElement>('button, a, input') ?? []);
    items()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = items();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, [open]);

  const go = (path: RoutePath | string) => {
    setOpen(false);
    setSearchOpen(false);
    setDropOpen(null);
    navigate(path as RoutePath);
  };

  const pathOf = (href: string) => href.split('#')[0];
  const isActive = (item: (typeof PRIMARY_NAV)[number]) =>
    item.href === '/'
      ? currentPath === '/'
      : currentPath === item.href ||
        currentPath.startsWith(`${item.href}/`) ||
        (item.children ?? []).some((child) => pathOf(child.href) !== '/' && currentPath === pathOf(child.href));

  const results = NAV_SEARCH_ITEMS.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <header className={`fw-header${compact ? ' is-compact' : ''}`}>
      <div className="fw-util">
        <p>AMFI Registered Mutual Fund Distributor · ARN {FARCON_CONFIG.arn}</p>
        <a href={`https://wa.me/${FARCON_CONFIG.whatsappNumber}`} target="_blank" rel="noreferrer">WhatsApp</a>
      </div>
      <div className="fw-header-bar">
        <BrandLockup onClick={() => go('/')} />
        <nav className="fw-nav" aria-label="Primary">
          {PRIMARY_NAV.map((item) =>
            item.href === '/services' || item.children ? (
              <div
                key={item.href}
                className={`fw-nav-drop${item.later ? ' fw-nav-later' : ''}`}
                onMouseEnter={() => setDropOpen(item.href)}
                onMouseLeave={() => setDropOpen(null)}
              >
                <button
                  type="button"
                  className={isActive(item) ? 'is-active' : ''}
                  aria-expanded={dropOpen === item.href}
                  aria-haspopup="true"
                  onClick={() => go(item.href)}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      setDropOpen(item.href);
                    }
                    if (event.key === 'Escape') setDropOpen(null);
                  }}
                >
                  {item.short} <ChevronDown size={14} aria-hidden="true" />
                </button>
                {dropOpen === item.href && (
                  item.href === '/services' ? (
                    <div className="fw-nav-panel svc-menu-panel">
                      <ServiceShowcase variant="menu" navigate={go} />
                    </div>
                  ) : (
                    <div className="fw-nav-panel fw-nav-list" onKeyDown={(event) => { if (event.key === 'Escape') setDropOpen(null); }}>
                      {item.children!.map((child) => (
                        <button
                          key={child.href}
                          type="button"
                          className={currentPath === pathOf(child.href) && !child.href.includes('#') ? 'is-active' : ''}
                          onClick={() => go(child.href)}
                        >
                          {child.label}
                        </button>
                      ))}
                    </div>
                  )
                )}
              </div>
            ) : (
              <button
                key={item.href}
                type="button"
                className={`${isActive(item) ? 'is-active' : ''}${item.later ? ' fw-nav-later' : ''}`}
                onClick={() => go(item.href)}
              >
                {item.short}
              </button>
            ),
          )}
          <div
            className="fw-nav-more"
            onMouseEnter={() => setMoreOpen(true)}
            onMouseLeave={() => setMoreOpen(false)}
          >
            <button
              type="button"
              className={PRIMARY_NAV.some((item) => item.later && currentPath === item.href) ? 'is-active' : ''}
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((value) => !value)}
            >
              More <ChevronDown size={14} aria-hidden="true" />
            </button>
            {moreOpen && (
              <div className="fw-nav-panel">
                {PRIMARY_NAV.filter((item) => item.later).map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    className={currentPath === item.href ? 'is-active' : ''}
                    onClick={() => go(item.href)}
                  >
                    {item.short}
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>
        <div className="fw-actions">
          <button type="button" className="fw-icon-btn" aria-label="Search pages" onClick={() => setSearchOpen((v) => !v)}>
            <Search size={18} />
          </button>
          <button type="button" className="fw-login" onClick={() => go('/investor-login')}>
            Investor Login
          </button>
          <button type="button" className="fw-book" onClick={onOpenConsultation}>
            <span className="fw-book-full">Book a Consultation</span>
            <span className="fw-book-short">Book a Call</span>
          </button>
          <button type="button" className="fw-menu-btn" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((v) => !v)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {searchOpen && (
        <div className="fw-search">
          <label>
            <span className="hf-note">Search pages</span>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try calculators, ELSS, contact"
            />
          </label>
          <ul>
            {(query.trim() ? results : NAV_SEARCH_ITEMS).map((item) => (
              <li key={item.href}>
                <button type="button" onClick={() => go(item.href)}>
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {open && createPortal(
        <>
          <button type="button" className="fw-scrim" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div ref={drawerRef} id="mobile-menu" className="fw-drawer" role="dialog" aria-modal="true" aria-label="Mobile">
            {PRIMARY_NAV.map((item) =>
              item.href === '/services' || item.children ? (
                <div key={item.href} className="fw-sub">
                  <button
                    type="button"
                    className={isActive(item) ? 'is-active' : ''}
                    aria-expanded={menuSub === item.href}
                    onClick={() => setMenuSub((value) => (value === item.href ? null : item.href))}
                  >
                    {item.label} <ChevronDown size={16} aria-hidden="true" />
                  </button>
                  {menuSub === item.href && (
                    <div className="svc-drawer-menu">
                      {item.href === '/services' ? (
                        <>
                          <button type="button" onClick={() => go('/services')}>All services</button>
                          <ServiceShowcase variant="menu" navigate={go} />
                        </>
                      ) : (
                        item.children!.map((child) => (
                          <button key={child.href} type="button" onClick={() => go(child.href)}>
                            {child.label}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <button key={item.href} type="button" className={isActive(item) ? 'is-active' : ''} onClick={() => go(item.href)}>
                  {item.label}
                </button>
              ),
            )}
            <div className="fw-drawer-actions">
              <button type="button" className="hf-btn hf-btn-green" onClick={() => { setOpen(false); onOpenConsultation(); }}>
                Book a Consultation
              </button>
              <a className="hf-btn hf-btn-outline" href={`https://wa.me/${FARCON_CONFIG.whatsappNumber}`} target="_blank" rel="noreferrer">
                Chat on WhatsApp
              </a>
              <button type="button" className="fw-drawer-login" onClick={() => go('/investor-login')}>Investor Login</button>
            </div>
          </div>
        </>,
        document.body,
      )}
    </header>
  );
};
