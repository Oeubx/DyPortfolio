import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  ChevronDown,
  ChevronUp,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { CertificateItem } from '../../types';
import { dataService } from '../../lib/supabaseClient';
import { ConfirmModal } from '../common/ConfirmModal';
import { TagInputWithNLP } from './TagInputWithNLP';
import {
  normalizeTags,
  validateOptionalUrl,
  validateRequiredText,
} from '../../lib/adminValidation';
import { suggestTagsFromText } from '../../lib/tagSuggester';
import type { AdminDirtyHandler } from './AdminModal';

interface CertManagerProps {
  certificates: CertificateItem[];
  onRefresh: () => Promise<void>;
  onDirtyStateChange?: (handler: AdminDirtyHandler) => void;
}

export const CertManager: React.FC<CertManagerProps> = ({
  certificates,
  onRefresh,
  onDirtyStateChange,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CertificateItem | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    onDirtyStateChange?.({
      isDirty: showForm,
      onDiscard: () => {
        setEditingId(null);
        setTitle('');
        setIssuer('');
        setIssueDate('');
        setCredentialUrl('');
        setTags([]);
        setSelectedFile(null);
        setShowForm(false);
        setError(null);
      },
    });
  }, [showForm, onDirtyStateChange]);

  useEffect(() => {
    return () => {
      onDirtyStateChange?.({ isDirty: false });
    };
  }, [onDirtyStateChange]);

  const nlpSourceText = useMemo(
    () => [title, issuer, 'certificate credential'].filter(Boolean).join(' '),
    [title, issuer]
  );

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setIssuer('');
    setIssueDate('');
    setCredentialUrl('');
    setTags([]);
    setSelectedFile(null);
    setShowForm(false);
  };

  const openCreate = () => {
    setError(null);
    setStatusMessage(null);
    if (showForm && !editingId) {
      resetForm();
      return;
    }
    resetForm();
    setShowForm(true);
  };

  const openEdit = (cert: CertificateItem) => {
    setError(null);
    setStatusMessage(null);
    setEditingId(cert.id);
    setTitle(cert.title);
    setIssuer(cert.issuer);
    setIssueDate(cert.issueDate || '');
    setCredentialUrl(cert.credentialUrl || '');
    setTags(cert.tags || []);
    setSelectedFile(null);
    setShowForm(true);
  };

  const handleToggleVisibility = async (id: string, current: boolean) => {
    await dataService.toggleCertificateVisibility(id, !current);
    await onRefresh();
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleteBusy(true);
    setError(null);
    setStatusMessage(null);
    try {
      await dataService.deleteCertificate(pendingDelete.id);
      if (editingId === pendingDelete.id) resetForm();
      setStatusMessage(`Deleted certificate "${pendingDelete.title}".`);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete certificate.');
    } finally {
      setDeleteBusy(false);
      setPendingDelete(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= certificates.length) return;
    const ids = certificates.map((c) => c.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await dataService.reorderTableItems('certificates', ids);
    await onRefresh();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const validationErr =
      validateRequiredText(title, 'Certificate Title') ||
      validateRequiredText(issuer, 'Issuing Organization') ||
      validateOptionalUrl(credentialUrl, 'Online Verification URL');
    if (validationErr) {
      setError(validationErr);
      return;
    }

    let normalizedTags = normalizeTags(tags);
    if (normalizedTags.length === 0) {
      normalizedTags = suggestTagsFromText({ text: nlpSourceText, context: 'certificate' });
    }
    if (normalizedTags.length === 0) {
      normalizedTags = ['verified'];
    }

    setIsSubmitting(true);
    try {
      if (editingId) {
        await dataService.updateCertificate(
          editingId,
          {
            title: title.trim(),
            issuer: issuer.trim(),
            issueDate: issueDate.trim() || new Date().toISOString().slice(0, 7),
            credentialUrl: credentialUrl.trim(),
            tags: normalizedTags,
          },
          selectedFile || undefined
        );
        setStatusMessage(`Updated certificate "${title.trim()}".`);
      } else {
        await dataService.addCertificate(
          {
            title: title.trim(),
            issuer: issuer.trim(),
            issueDate: issueDate.trim() || new Date().toISOString().slice(0, 7),
            credentialUrl: credentialUrl.trim(),
            tags: normalizedTags,
            isVisible: true,
          },
          selectedFile || undefined
        );
        setStatusMessage(`Saved certificate "${title.trim()}".`);
      }

      resetForm();
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save certificate.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-border-default">
        <div>
          <h4 className="font-bold text-sm text-fg-primary">Certificate Vault</h4>
          <p className="text-xs text-fg-muted">
            Add, edit, reorder, show/hide, or attach online verification links and files.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showForm && !editingId ? 'Cancel' : 'Add Certificate'}</span>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg border border-status-error/40 bg-status-error/10 text-xs text-status-error">
          {error}
        </div>
      )}
      {statusMessage && (
        <div className="p-3 rounded-lg border border-border-default bg-bg-surface text-xs text-fg-primary font-medium">
          {statusMessage}
        </div>
      )}

      {/* Add / Edit Certificate Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="p-4 rounded-xl border border-border-default bg-bg-surface space-y-3"
        >
          <div className="flex items-center justify-between mb-1">
            <div className="font-bold text-xs uppercase tracking-wider text-fg-primary">
              {editingId ? 'Edit Certificate Entry' : 'New Certificate Entry'}
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-fg-muted hover:text-fg-primary transition"
              >
                Cancel Edit
              </button>
            )}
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
                Online Verification URL
              </label>
              <input
                type="url"
                value={credentialUrl}
                onChange={(e) => setCredentialUrl(e.target.value)}
                placeholder="https://credly.com/... or https://..."
                className="w-full px-3 py-1.5 rounded border border-border-default bg-bg-primary text-fg-primary placeholder:text-fg-muted"
              />
            </div>
          </div>

          <TagInputWithNLP
            tags={tags}
            onChange={setTags}
            sourceText={nlpSourceText}
            context="certificate"
            autoPopulate={!editingId}
          />

          <div className="text-xs">
            <label className="block text-fg-secondary font-semibold mb-1">
              {editingId ? 'Replace Image / PDF (Optional)' : 'Certificate Image / PDF (Optional)'}
            </label>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-border-default cursor-pointer hover:bg-bg-primary transition text-fg-secondary hover:text-fg-primary shrink-0">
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
              {isSubmitting
                ? 'Saving...'
                : editingId
                ? 'Save Changes'
                : 'Save Certificate'}
            </button>
          </div>
        </form>
      )}

      {/* Certificates List */}
      <div className="space-y-2">
        {certificates.map((cert, index) => (
          <div
            key={cert.id}
            className={`p-3.5 rounded-xl border flex items-center justify-between gap-4 transition ${
              cert.isVisible
                ? 'border-border-default bg-bg-primary'
                : 'border-dashed border-border-strong bg-bg-surface/30 opacity-60'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 rounded-lg bg-bg-surface border border-border-default shrink-0">
                <Award className="w-4 h-4 text-fg-primary" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-xs text-fg-primary truncate flex items-center gap-2">
                  <span className="truncate">{cert.title}</span>
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-medium text-fg-secondary hover:text-fg-primary underline underline-offset-2 shrink-0"
                      title="Open verification link"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Verify</span>
                    </a>
                  )}
                </div>
                <div className="text-[11px] text-fg-muted">
                  {cert.issuer} • {cert.issueDate} {!cert.isVisible && '(Hidden from Public)'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => handleMove(index, -1)}
                className="p-1.5 rounded-lg border border-border-default text-fg-muted hover:text-fg-primary transition disabled:opacity-30"
                title="Move up"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={index === certificates.length - 1}
                onClick={() => handleMove(index, 1)}
                className="p-1.5 rounded-lg border border-border-default text-fg-muted hover:text-fg-primary transition disabled:opacity-30"
                title="Move down"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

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

              <button
                type="button"
                onClick={() => openEdit(cert)}
                className="p-1.5 rounded-lg border border-border-default text-fg-secondary hover:text-fg-primary hover:bg-bg-surface transition"
                title="Edit Certificate"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setPendingDelete(cert)}
                className="p-1.5 rounded-lg border border-border-default text-fg-muted hover:text-status-error transition"
                title="Delete Certificate"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        isOpen={pendingDelete !== null}
        title={pendingDelete ? `Delete "${pendingDelete.title}"?` : 'Delete certificate?'}
        description="This will permanently delete the certificate record and any uploaded file from Supabase."
        confirmLabel="Delete Permanently"
        variant="danger"
        isLoading={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};
