import React from 'react';
import { Mail, Linkedin, Twitter, Facebook, Github, Download, Shield } from 'lucide-react';
import { portfolioConfig } from '../../../portfolio.config';

interface FooterProps {
  onQuickDownload?: () => void;
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onQuickDownload, onOpenAdmin }) => {
  const { personal } = portfolioConfig;

  return (
    <footer className="border-t border-border-default bg-bg-primary py-14 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
        {/* Left Column: Brand & Copyright */}
        <div className="text-center md:text-left space-y-1">
          <div className="font-bold text-base tracking-tight text-fg-primary">
            {personal.name}
          </div>
          <p className="text-xs text-fg-muted">
            Dynamic Portfolio & Resume Builder • Licensed under MIT
          </p>
        </div>

        {/* Center: Contact & Social Channels */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
          {/* Professional Email */}
          <a
            href={`mailto:${personal.emailProfessional}`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
            title="Professional Inquiries"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Pro Email</span>
          </a>

          {/* Personal Email */}
          <a
            href={`mailto:${personal.emailPersonal}`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
            title="Personal Email"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Personal</span>
          </a>

          {/* LinkedIn */}
          {personal.socials.linkedin && (
            <a
              href={personal.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-md border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-4 h-4" />
            </a>
          )}

          {/* X / Twitter */}
          {personal.socials.x && (
            <a
              href={personal.socials.x}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-md border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
              aria-label="X (Twitter)"
            >
              <Twitter className="w-4 h-4" />
            </a>
          )}

          {/* Facebook */}
          {personal.socials.facebook && (
            <a
              href={personal.socials.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-md border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
              aria-label="Facebook"
            >
              <Facebook className="w-4 h-4" />
            </a>
          )}

          {/* GitHub */}
          {personal.socials.github && (
            <a
              href={personal.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-md border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
              aria-label="GitHub"
            >
              <Github className="w-4 h-4" />
            </a>
          )}
        </div>

        {/* Right Column: Actions (Quick Download & Admin Lock) */}
        <div className="flex items-center gap-2">
          {__ADMIN_ENABLED__ && onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface text-xs font-semibold transition"
              title="Open Staging Admin Management Portal"
              aria-label="Open Staging Admin Management Portal"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Staging • Admin</span>
            </button>
          )}

          <button
            type="button"
            onClick={onQuickDownload}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Download CV</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
