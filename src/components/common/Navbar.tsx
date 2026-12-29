import React, { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  ChevronDown,
  Download,
  FileText,
  Home,
  Layers,
  Mail,
  Menu,
  User,
  X,
} from 'lucide-react';
import { portfolioConfig } from '../../../portfolio.config';
import { ThemeToggle } from './ThemeToggle';
import { ProfileAvatar } from './ProfileAvatar';

interface NavbarProps {
  avatarUrl?: string | null;
  showBrand?: boolean;
  onQuickDownload?: () => void;
  onJumpToFooter?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  avatarUrl,
  showBrand = true,
  onQuickDownload,
  onJumpToFooter,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [resumeMenuOpen, setResumeMenuOpen] = useState(false);
  const resumeMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen && !resumeMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setResumeMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, resumeMenuOpen]);

  useEffect(() => {
    if (!resumeMenuOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (resumeMenuRef.current && !resumeMenuRef.current.contains(e.target as Node)) {
        setResumeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [resumeMenuOpen]);

  const handleDownloadClick = () => {
    setMenuOpen(false);
    setResumeMenuOpen(false);
    onQuickDownload?.();
  };

  const handleFooterClick = () => {
    setMenuOpen(false);
    setResumeMenuOpen(false);
    onJumpToFooter?.();
  };

  const primaryLinks = [
    { name: 'Home', href: '#home', icon: Home },
    { name: 'Projects', href: '#projects', icon: Layers },
    { name: 'Experiences', href: '#experiences', icon: Briefcase },
    { name: 'About Me', href: '#about', icon: User },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border-default bg-bg-primary/85 backdrop-blur-md transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Desktop / Laptop Horizontal Navbar: Profile Pic (left), Links (centered), Theme Toggle (right) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:grid lg:grid-cols-[1fr_auto_1fr] items-center w-full gap-4"
        >
          <div className="justify-self-start flex items-center">
            <a
              href="#home"
              aria-label={portfolioConfig.personal.name}
              title={portfolioConfig.personal.name}
              aria-hidden={!showBrand}
              tabIndex={showBrand ? 0 : -1}
              className={`inline-flex items-center rounded-full hover:opacity-85 transition-all duration-200 motion-reduce:transition-none shrink-0 ${
                showBrand
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 -translate-y-1 pointer-events-none select-none'
              }`}
            >
              <ProfileAvatar
                size="sm"
                avatarUrl={avatarUrl}
                name={portfolioConfig.personal.name}
              />
            </a>
          </div>

          <div className="justify-self-center flex items-center justify-center gap-2 xl:gap-4">
            {primaryLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded-lg text-sm font-medium text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition whitespace-nowrap"
              >
                {link.name}
              </a>
            ))}

            {/* Merged My Resume Hover / Click Dropdown */}
            <div
              ref={resumeMenuRef}
              className="relative group"
              onMouseEnter={() => setResumeMenuOpen(true)}
              onMouseLeave={() => setResumeMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setResumeMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={resumeMenuOpen}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition whitespace-nowrap"
              >
                <span>My Resume</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    resumeMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div
                role="menu"
                className={`absolute left-0 top-full pt-2 w-60 z-50 transition-all duration-150 ${
                  resumeMenuOpen
                    ? 'opacity-100 visible translate-y-0'
                    : 'opacity-0 invisible -translate-y-1 pointer-events-none'
                }`}
              >
                <div className="rounded-xl border border-border-default bg-bg-primary shadow-xl p-1.5 space-y-1">
                  <a
                    href="#resume"
                    role="menuitem"
                    onClick={() => setResumeMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
                  >
                    <FileText className="w-4 h-4 shrink-0 text-fg-muted" />
                    <span>View Dynamic Resume</span>
                  </a>

                  {onQuickDownload && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleDownloadClick}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition text-left"
                    >
                      <Download className="w-4 h-4 shrink-0 text-fg-muted" />
                      <span>Download Default Resume</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {onJumpToFooter && (
              <button
                type="button"
                onClick={handleFooterClick}
                className="px-3 py-2 rounded-lg text-sm font-medium text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition whitespace-nowrap"
              >
                Contact
              </button>
            )}
          </div>

          <div className="justify-self-end flex items-center shrink-0">
            <ThemeToggle />
          </div>
        </nav>

        {/* Mobile / Tablet Compact Header */}
        <div className="flex lg:hidden items-center justify-between w-full gap-3">
          <a
            href="#home"
            aria-label={portfolioConfig.personal.name}
            title={portfolioConfig.personal.name}
            aria-hidden={!showBrand}
            tabIndex={showBrand ? 0 : -1}
            className={`inline-flex items-center gap-2.5 min-w-0 hover:opacity-85 transition-all duration-200 motion-reduce:transition-none ${
              showBrand
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 -translate-y-1 pointer-events-none select-none'
            }`}
          >
            <ProfileAvatar
              size="sm"
              avatarUrl={avatarUrl}
              name={portfolioConfig.personal.name}
            />
            <span className="text-sm font-bold tracking-tight text-fg-primary truncate">
              {portfolioConfig.personal.name}
            </span>
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="ml-auto inline-flex items-center justify-center min-h-11 min-w-11 p-2 rounded-lg border border-border-default bg-bg-primary text-fg-secondary hover:text-fg-primary hover:bg-bg-surface hover:border-border-strong transition shrink-0"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="nav-menu-drawer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile / Tablet Burger Drawer */}
      {menuOpen && (
        <div className="lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 top-16 z-40 bg-black/30 backdrop-blur-[1px]"
          />
          <nav
            id="nav-menu-drawer"
            aria-label="Mobile navigation"
            className="relative sm:absolute sm:right-6 sm:top-full sm:mt-2 sm:w-72 z-50 border-b sm:border border-border-default sm:rounded-2xl bg-bg-primary shadow-xl px-4 sm:px-5 py-4 space-y-1.5 max-h-[calc(100dvh-5rem)] overflow-y-auto"
          >
            {primaryLinks.map((link) => {
              const Icon = link.icon;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 min-h-11 px-3 py-2 rounded-lg text-sm font-medium text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
                >
                  <Icon className="w-4 h-4 shrink-0 text-fg-muted" />
                  <span>{link.name}</span>
                </a>
              );
            })}

            <a
              href="#resume"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 min-h-11 px-3 py-2 rounded-lg text-sm font-medium text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
            >
              <FileText className="w-4 h-4 shrink-0 text-fg-muted" />
              <span>Dynamic Resume</span>
            </a>

            {onQuickDownload && (
              <button
                type="button"
                onClick={handleDownloadClick}
                className="w-full flex items-center gap-3 min-h-11 px-3 py-2 rounded-lg text-sm font-medium text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition text-left"
              >
                <Download className="w-4 h-4 shrink-0 text-fg-muted" />
                <span>Download My Resume</span>
              </button>
            )}

            {onJumpToFooter && (
              <button
                type="button"
                onClick={handleFooterClick}
                className="w-full flex items-center gap-3 min-h-11 px-3 py-2 rounded-lg text-sm font-medium text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition text-left"
              >
                <Mail className="w-4 h-4 shrink-0 text-fg-muted" />
                <span>Contact</span>
              </button>
            )}

            <div className="pt-3 mt-2 border-t border-border-default flex items-center justify-center">
              <ThemeToggle />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
