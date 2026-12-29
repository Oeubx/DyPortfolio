import React from 'react';
import { User, Heart, Sparkles, MapPin, Globe } from 'lucide-react';
import { portfolioConfig } from '../../portfolio.config';
import {
  CertificateItem,
  ContactSettings,
  LanguageItem,
  PersonalDetailItem,
  SkillItem,
} from '../types';
import { resolvePersonalContact } from '../lib/contactSettings';
import { CertificatesPage } from './CertificatesPage';
import { LanguagesPage } from './LanguagesPage';
import { SkillsPage } from './SkillsPage';

interface AboutPageProps {
  certificates: CertificateItem[];
  languages: LanguageItem[];
  skills: SkillItem[];
  personalDetails: PersonalDetailItem[];
  contactSettings?: ContactSettings | null;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  certificates,
  languages,
  skills,
  personalDetails,
  contactSettings,
}) => {
  const { personal } = portfolioConfig;
  const resolved = resolvePersonalContact(contactSettings);

  const hobbies = personalDetails.filter((d) => d.category === 'hobby' && d.isVisible);
  const others = personalDetails.filter((d) => (d.category === 'interest' || d.category === 'custom') && d.isVisible);

  const jumpLinks = [
    { name: 'Certificates', href: '#certificates' },
    { name: 'Languages', href: '#languages' },
    { name: 'Skills', href: '#skills' },
    { name: 'Others', href: '#others' },
  ];

  return (
    <section id="about" className="py-20 border-b border-border-default scroll-mt-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-fg-muted mb-2">
            <User className="w-4 h-4" />
            <span>Behind the Code</span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-fg-primary">
            About Me & Personal Details
          </h2>
        </div>

        {/* Narrative & Location */}
        <div className="max-w-3xl space-y-4 text-sm sm:text-base text-fg-secondary leading-relaxed mb-8">
          {resolved.aboutParagraphs.length > 0 ? (
            resolved.aboutParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))
          ) : (
            <>
              <p>
                Hello! I'm <strong className="text-fg-primary">{personal.name}</strong>, a developer dedicated to
                building clean, scalable web software with an emphasis on dynamic personalization, robust architecture, and
                transparent user experiences.
              </p>
              <p>
                I created <strong className="text-fg-primary">DyPortfolio</strong> (Dynamic + Portfolio) out of a real-world
                need: having a fast, reliable, and accessible portfolio that lets you customize resume contents on the fly based
                on role necessities while delivering high-speed, ATS-compliant single-page PDF exports anywhere you are.
              </p>
            </>
          )}
          {(resolved.aboutLocation || resolved.aboutAvailability) && (
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-fg-muted pt-2">
              {resolved.aboutLocation && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {resolved.aboutLocation}
                </span>
              )}
              {resolved.aboutAvailability && (
                <span className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  {resolved.aboutAvailability}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Subsection Jump Pills */}
        <nav aria-label="About Me subsections" className="flex flex-wrap items-center gap-2">
          {jumpLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-border-default bg-bg-surface text-fg-secondary hover:text-fg-primary hover:border-border-strong transition"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Embedded Subsections: Certificates, Languages, Skills */}
        <CertificatesPage certificates={certificates} embedded />
        <LanguagesPage languages={languages} embedded />
        <SkillsPage skills={skills} embedded />

        {/* Others Subsection (Hobbies & Additional Highlights) */}
        <div id="others" className="pt-12 mt-12 border-t border-border-default scroll-mt-16">
          <div className="mb-8">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-fg-muted mb-2">
              <Sparkles className="w-4 h-4" />
              <span>Beyond Engineering</span>
            </div>
            <h3 className="text-2xl font-extrabold tracking-tight text-fg-primary">
              Others
            </h3>
          </div>

          <div className="space-y-6">
            {/* Hobbies & Creative Pursuits */}
            <div className="p-6 rounded-2xl border border-border-default bg-bg-primary">
              <div className="flex items-center gap-2 mb-4">
                <Heart className="w-4 h-4 text-fg-primary" />
                <h4 className="font-bold text-sm text-fg-primary uppercase tracking-wider">
                  Hobbies & Personal Interests
                </h4>
              </div>
              <div className="space-y-3">
                {hobbies.map((hobby) => (
                  <div key={hobby.id} className="flex items-center justify-between text-xs gap-4">
                    <span className="font-semibold text-fg-primary">{hobby.label}</span>
                    {hobby.proficiency && (
                      <span className="text-fg-muted text-[11px] font-medium text-right">{hobby.proficiency}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Custom / Trivia Highlights */}
            {others.length > 0 && (
              <div className="p-6 rounded-2xl border border-border-default bg-bg-surface/40">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-fg-primary" />
                  <h4 className="font-bold text-sm text-fg-primary uppercase tracking-wider">
                    Additional Highlights
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {others.map((item) => (
                    <span
                      key={item.id}
                      className="px-3 py-1 rounded-full text-xs font-medium border border-border-default text-fg-secondary bg-bg-primary"
                    >
                      {item.label} {item.proficiency ? `• ${item.proficiency}` : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
