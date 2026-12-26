import React, { useState } from 'react';
import { Award, ExternalLink, Eye, X } from 'lucide-react';
import { CertificateItem } from '../types';

interface CertificatesPageProps {
  certificates: CertificateItem[];
  embedded?: boolean;
}

export const CertificatesPage: React.FC<CertificatesPageProps> = ({
  certificates,
  embedded = false,
}) => {
  const [activeModalCert, setActiveModalCert] = useState<CertificateItem | null>(null);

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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveModalCert(null)}
        >
          <div
            className="relative w-full max-w-2xl rounded-2xl border border-border-default bg-bg-primary p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveModalCert(null)}
              className="absolute top-4 right-4 p-2 rounded-lg text-fg-muted hover:text-fg-primary hover:bg-bg-surface transition"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-fg-primary mb-1">
              {activeModalCert.title}
            </h3>
            <p className="text-xs text-fg-muted mb-6">
              Issued by {activeModalCert.issuer} • {activeModalCert.issueDate}
            </p>

            <div className="w-full h-80 rounded-lg border border-border-default bg-bg-surface flex items-center justify-center overflow-hidden">
              {activeModalCert.fileUrl ? (
                /\.pdf($|\?)/i.test(activeModalCert.fileUrl) ? (
                  <iframe
                    src={activeModalCert.fileUrl}
                    title={activeModalCert.title}
                    className="w-full h-full border-0"
                  />
                ) : (
                  <img
                    src={activeModalCert.fileUrl}
                    alt={activeModalCert.title}
                    className="max-h-full max-w-full object-contain"
                  />
                )
              ) : (
                <div className="text-center text-xs text-fg-muted">
                  <Award className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <span>Verified Credential Record</span>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              {activeModalCert.fileUrl && /\.pdf($|\?)/i.test(activeModalCert.fileUrl) && (
                <a
                  href={activeModalCert.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border-default text-xs font-semibold text-fg-primary hover:bg-bg-surface transition"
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
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border-default text-xs font-semibold text-fg-primary hover:bg-bg-surface transition"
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
      <div id="certificates" className="pt-12 mt-12 border-t border-border-default scroll-mt-20">
        {innerContent}
      </div>
    );
  }

  return (
    <section id="certificates" className="py-20 border-b border-border-default scroll-mt-20">
      <div className="max-w-5xl mx-auto px-6">{innerContent}</div>
    </section>
  );
};
