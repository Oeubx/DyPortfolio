import React, { useState } from 'react';
import { Menu, X, FileText } from 'lucide-react';
import { portfolioConfig } from '../../../portfolio.config';
import { ThemeToggle } from './ThemeToggle';
import { ProfileAvatar } from './ProfileAvatar';

interface NavbarProps {
  avatarUrl?: string | null;
}

export const Navbar: React.FC<NavbarProps> = ({ avatarUrl }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border-default bg-bg-primary/85 backdrop-blur-md transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Profile Avatar Brand */}
        <a
          href="#home"
          aria-label={portfolioConfig.personal.name}
          title={portfolioConfig.personal.name}
          className="inline-flex items-center rounded-full hover:opacity-85 transition"
        >
          <ProfileAvatar
            size="sm"
            avatarUrl={avatarUrl}
            name={portfolioConfig.personal.name}
          />
        </a>

        {/* Desktop Navigation Links & Theme Toggle */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Primary navigation">
          {portfolioConfig.navigation.links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-fg-secondary hover:text-fg-primary transition"
            >
              {link.name}
            </a>
          ))}

          {/* Action Link to Resume */}
          <a
            href="#resume"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition shadow-sm"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Resume</span>
          </a>

          <ThemeToggle />
        </nav>

        {/* Mobile Hamburger & Theme Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border-default bg-bg-primary px-6 py-4 space-y-3">
          {portfolioConfig.navigation.links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-fg-secondary hover:text-fg-primary transition"
            >
              {link.name}
            </a>
          ))}
          <a
            href="#resume"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-center gap-2 w-full py-2 rounded-md bg-accent-bg text-accent-fg text-sm font-semibold hover:bg-accent-hover transition"
          >
            <FileText className="w-4 h-4" />
            <span>Resume</span>
          </a>
        </div>
      )}
    </header>
  );
};
