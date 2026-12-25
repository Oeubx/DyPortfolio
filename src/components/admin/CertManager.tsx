import React, { useState } from 'react';
import { Plus, Eye, EyeOff, Trash2, Award, Upload } from 'lucide-react';
import { CertificateItem } from '../../types';
import { dataService } from '../../lib/supabaseClient';

interface CertManagerProps {
  certificates: CertificateItem[];
  onRefresh: () => Promise<void>;
}

export const CertManager: React.FC<CertManagerProps> = ({ certificates, onRefresh }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleToggleVisibility = async (id: string, current: boolean) => {
    await dataService.toggleCertificateVisibility(id, !current);
    await onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this certificate record?')) {
      await dataService.deleteCertificate(id);
      await onRefresh();
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !issuer) return;

    setIsSubmitting(true);
    try {
      await dataService.addCertificate(
        {
          title,
          issuer,
          issueDate: issueDate || new Date().toISOString().slice(0, 7),
          credentialUrl: credentialUrl || undefined,
          tags: ['verified'],
          isVisible: true,
        },
        selectedFile || undefined
      );

      setTitle('');
      setIssuer('');
      setIssueDate('');
      setCredentialUrl('');
      setSelectedFile(null);
      setShowAddForm(false);
      await onRefresh();
    } catch (err) {
      console.error('Failed to add certificate:', err);
      alert('Could not save certificate.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-border-default">
        <div>
          <h4 className="font-bold text-sm text-fg-primary">
            Certificate Vault
          </h4>
          <p className="text-xs text-fg-muted">
            Show, hide, or upload credentials without editing code or committing to Git.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showAddForm ? 'Cancel' : 'Add Certificate'}</span>
        </button>
      </div>

      {/* Add Certificate Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="p-4 rounded-xl border border-border-default bg-bg-surface space-y-3"
        >
          <div className="font-bold text-xs uppercase tracking-wider text-fg-primary mb-2">
            New Certificate Entry
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">
                Certificate Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. AWS Certified Solutions Architect"
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">
                Issuing Organization *
              </label>
              <input
                type="text"
                required
                value={issuer}
                onChange={(e) => setIssuer(e.target.value)}
                placeholder="e.g. Amazon Web Services"
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">
                Issue Date (YYYY-MM)
              </label>
              <input
                type="text"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                placeholder="e.g. 2024-06"
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>
            <div>
              <label className="block text-fg-secondary font-semibold mb-1">
                Verification URL
              </label>
              <input
                type="url"
                value={credentialUrl}
                onChange={(e) => setCredentialUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-fg-secondary mb-1">
              Certificate Image / PDF (Optional)
            </label>
            <div className="flex items-center gap-2 text-xs">
              <label className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-border-default cursor-pointer hover:bg-bg-primary transition text-fg-secondary hover:text-fg-primary">
                <Upload className="w-3.5 h-3.5" />
                <span>Choose File</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </label>
              <span className="text-fg-muted text-[11px] truncate">
                {selectedFile ? selectedFile.name : 'No file chosen'}
              </span>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-accent-bg text-accent-fg font-semibold text-xs hover:bg-accent-hover transition disabled:opacity-50"
            >
              {isSubmitting ? 'Uploading & Saving...' : 'Save Certificate'}
            </button>
          </div>
        </form>
      )}

      {/* Certificates List */}
      <div className="space-y-2">
        {certificates.map((cert) => (
          <div
            key={cert.id}
            className={`p-3.5 rounded-xl border flex items-center justify-between gap-4 transition ${
              cert.isVisible
                ? 'border-border-default bg-bg-primary'
                : 'border-dashed border-border-strong bg-bg-surface/30 opacity-60'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 rounded-lg bg-bg-surface border border-border-default">
                <Award className="w-4 h-4 text-fg-primary" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-xs text-fg-primary truncate">
                  {cert.title}
                </div>
                <div className="text-[11px] text-fg-muted">
                  {cert.issuer} • {cert.issueDate} {!cert.isVisible && '(Hidden from Public)'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Show / Hide Toggle Button */}
              <button
                type="button"
                onClick={() => handleToggleVisibility(cert.id, cert.isVisible)}
                className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition ${
                  cert.isVisible
                    ? 'border-border-default text-fg-secondary hover:text-fg-primary'
                    : 'border-border-strong text-fg-muted hover:text-fg-primary'
                }`}
                title={cert.isVisible ? 'Hide from public' : 'Show publicly'}
              >
                {cert.isVisible ? (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline text-[11px]">Visible</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline text-[11px]">Hidden</span>
                  </>
                )}
              </button>

              {/* Delete Button */}
              <button
                type="button"
                onClick={() => handleDelete(cert.id)}
                className="p-1.5 rounded-lg border border-border-default text-fg-muted hover:text-status-error transition"
                title="Delete Certificate"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
