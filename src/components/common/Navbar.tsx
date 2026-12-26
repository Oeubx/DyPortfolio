import React, { useEffect, useState } from 'react';
import { Menu, X, Download, FileText, ArrowDown } from 'lucide-react';
import { portfolioConfig } from '../../../portfolio.config';
import { ThemeToggle } from './ThemeToggle';
import { ProfileAvatar } from './ProfileAvatar';

interface NavbarProps {
  avatarUrl?: string | null;
  onQuickDownload?: () => void;
  onJumpToFooter?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  avatarUrl,
  onQuickDownload,
  onJumpToFooter,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleDownloadClick = () => {
    setMenuOpen(false);
    onQuickDownload?.();
  };

  const handleFooterClick = () => {
    setMenuOpen(false);
    onJumpToFooter?.();
  };

  const menuLinks = [
    ...portfolioConfig.navigation.links,
    { name: 'About Me', href: '#about' },
    { name: 'Dynamic Resume', href: '#resume' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border-default bg-bg-primary/85 backdrop-blur-md transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-16 py-2 flex items-center justify-between gap-4">
        {/* Profile Avatar Brand */}
        <a
          href="#home"
          aria-label={portfolioConfig.personal.name}
          title={portfolioConfig.personal.name}
          className="inline-flex items-center rounded-full hover:opacity-85 transition shrink-0"
        >
          <ProfileAvatar
            size="sm"
            avatarUrl={avatarUrl}
            name={portfolioConfig.personal.name}
          />
        </a>

        {/* Theme Toggle + Universal 3-Line Hamburger Trigger */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center min-h-11 min-w-11 sm:min-h-9 sm:min-w-9 p-2 rounded-lg border border-border-default bg-bg-primary text-fg-secondary hover:text-fg-primary hover:bg-bg-surface hover:border-border-strong transition shrink-0"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="nav-menu-drawer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Backdrop & Hamburger Menu Drawer / Popover */}
      {menuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 top-16 z-40 bg-black/25 backdrop-blur-[1px]"
          />
          <nav
            id="nav-menu-drawer"
            aria-label="Primary navigation"
            className="relative sm:absolute sm:right-6 sm:top-full sm:mt-2 sm:w-72 z-50 border-b sm:border border-border-default sm:rounded-2xl bg-bg-primary shadow-xl px-4 sm:px-5 py-4 space-y-2 max-h-[calc(100dvh-5rem)] overflow-y-auto"
          >
            <div className="pb-2 mb-1 border-b border-border-default">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                Navigation
              </p>
            </div>

            {menuLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between min-h-11 px-3 py-2 rounded-lg text-sm font-medium text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
              >
                <span>{link.name}</span>
                {link.href === '#resume' && <FileText className="w-3.5 h-3.5 text-fg-muted" />}
              </a>
            ))}

            {onJumpToFooter && (
              <button
                type="button"
                onClick={handleFooterClick}
                className="w-full flex items-center justify-between min-h-11 px-3 py-2 rounded-lg text-sm font-medium text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition text-left"
              >
                <span>Contact & Footer</span>
                <ArrowDown className="w-3.5 h-3.5 text-fg-muted" />
              </button>
            )}

            {onQuickDownload && (
              <div className="pt-3 mt-2 border-t border-border-default">
                <button
                  type="button"
                  onClick={handleDownloadClick}
                  className="w-full min-h-11 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition shadow-sm"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Download Default Resume</span>
                </button>
              </div>
            )}
          </nav>
        </>
      )}
    </header>
  );
};
