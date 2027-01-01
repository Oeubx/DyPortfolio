import React, { useEffect, useState } from 'react';
import { Award, ExternalLink, Eye, X } from 'lucide-react';
import { CertificateItem } from '../types';

const buildPdfPreviewUrl = (rawUrl: string): string => {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.includes('#')) return trimmed;
  return `${trimmed}#toolbar=0&navpanes=0&scrollbar=0&view=Fit`;
};

interface CertificatesPageProps {
  certificates: CertificateItem[];
  embedded?: boolean;
  compact?: boolean;
}

export const CertificatesPage: React.FC<CertificatesPageProps> = ({
  certificates,
  embedded = false,
  compact = false,
}) => {
  const [activeModalCert, setActiveModalCert] = useState<CertificateItem | null>(null);

  useEffect(() => {
    if (!activeModalCert) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModalCert(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeModalCert]);

  const visibleCertificates = certificates.filter((c) => c.isVisible);

  const innerContent = (
    <>
      {/* Section Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-fg-muted mb-2">
          <Award className="w-4 h-4" />
          <span>Verified Credentials</span>
        </div>
        {embedded ? (
          <h3 className="text-2xl font-extrabold tracking-tight text-fg-primary">
            Certifications & Honors
          </h3>
        ) : (
          <h2 className="text-3xl font-extrabold tracking-tight text-fg-primary">
            Certifications & Honors
          </h2>
        )}
      </div>

        {/* Certificates Grid */}
        <div
          className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2 lg:grid-cols-3'} gap-6`}
        >
          {visibleCertificates.map((cert) => (
            <div
              key={cert.id}
              className="p-5 rounded-xl border border-border-default bg-bg-primary flex flex-col justify-between hover:border-border-strong transition"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded border border-border-default text-fg-secondary bg-bg-surface">
                    {cert.issuer}
                  </span>
                  <span className="text-xs text-fg-muted font-mono">
                    {cert.issueDate}
                  </span>
                </div>

                <h3 className="font-bold text-base text-fg-primary mb-2 leading-snug">
                  {cert.title}
                </h3>
              </div>

              {/* Actions & Links */}
              <div className="flex items-center justify-between pt-4 border-t border-border-default text-xs font-medium">
                {cert.fileUrl ? (
                  <button
                    type="button"
                    onClick={() => setActiveModalCert(cert)}
                    className="flex items-center gap-1.5 text-fg-secondary hover:text-fg-primary transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Inspect</span>
                  </button>
                ) : (
                  <span className="text-fg-muted text-[11px]">Verified</span>
                )}

                {cert.credentialUrl && (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-fg-secondary hover:text-fg-primary transition"
                    title="External Verification Link"
                  >
                    <span>Verify</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

      {/* Certificate Viewer Modal */}
      {activeModalCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          onClick={() => setActiveModalCert(null)}
        >
          <div
            className="relative w-full max-w-4xl max-h-[90dvh] flex flex-col overflow-hidden rounded-2xl border border-border-default bg-bg-primary shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-border-default flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3
                  id="cert-modal-title"
                  className="text-lg sm:text-xl font-bold text-fg-primary leading-snug"
                >
                  {activeModalCert.title}
                </h3>
                <p className="text-xs text-fg-muted mt-0.5">
                  Issued by {activeModalCert.issuer} • {activeModalCert.issueDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalCert(null)}
                className="p-2 rounded-lg text-fg-muted hover:text-fg-primary hover:bg-bg-surface transition shrink-0"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Preview Body */}
            <div className="flex-1 min-h-0 p-4 sm:p-5 bg-bg-surface/40 flex items-center justify-center overflow-y-auto">
              {activeModalCert.fileUrl ? (
                /\.pdf($|\?)/i.test(activeModalCert.fileUrl) ? (
                  <div className="w-full h-[58dvh] sm:h-[66dvh] min-h-[200px] sm:min-h-[340px] rounded-xl border border-border-default bg-bg-primary overflow-hidden">
                    <iframe
                      src={buildPdfPreviewUrl(activeModalCert.fileUrl)}
                      title={activeModalCert.title}
                      className="w-full h-full border-0"
                    />
                  </div>
                ) : (
                  <img
                    src={activeModalCert.fileUrl}
                    alt={activeModalCert.title}
                    className="max-h-[66dvh] max-w-full object-contain rounded-xl border border-border-default bg-bg-primary shadow-sm"
                  />
                )
              ) : (
                <div className="py-16 text-center text-xs text-fg-muted">
                  <Award className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <span>Verified Credential Record</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-6 py-3.5 border-t border-border-default bg-bg-primary flex flex-wrap items-center justify-end gap-2.5">
              {activeModalCert.fileUrl && /\.pdf($|\?)/i.test(activeModalCert.fileUrl) && (
                <a
                  href={activeModalCert.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border-default text-xs font-semibold text-fg-primary hover:bg-bg-surface transition"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open PDF</span>
                </a>
              )}
              {activeModalCert.credentialUrl && (
                <a
                  href={activeModalCert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border-default text-xs font-semibold text-fg-primary hover:bg-bg-surface transition"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Verify on Issuer Site</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setActiveModalCert(null)}
                className="px-4 py-2 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  if (embedded) {
    return (
      <div
        id="certificates"
        className={
          compact ? 'scroll-mt-16' : 'pt-12 mt-12 border-t border-border-default scroll-mt-16'
        }
      >
        {innerContent}
      </div>
    );
  }

  return (
    <section id="certificates" className="py-20 border-b border-border-default scroll-mt-16">
      <div className="max-w-5xl mx-auto px-6">{innerContent}</div>
    </section>
  );
};
