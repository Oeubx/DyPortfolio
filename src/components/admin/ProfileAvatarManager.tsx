import React, { useState } from 'react';
import { RotateCcw, Upload, User } from 'lucide-react';
import { ProfileAvatar } from '../common/ProfileAvatar';
import { ConfirmModal } from '../common/ConfirmModal';
import { dataService } from '../../lib/supabaseClient';
import { portfolioConfig } from '../../../portfolio.config';
import { validateAvatarFile } from '../../lib/adminValidation';

interface ProfileAvatarManagerProps {
  avatarUrl: string | null;
  onRefresh: () => Promise<void>;
}

export const ProfileAvatarManager: React.FC<ProfileAvatarManagerProps> = ({
  avatarUrl,
  onRefresh,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);

    const fileError = validateAvatarFile(selectedFile);
    if (fileError || !selectedFile) {
      setError(fileError || 'Please select a valid image file.');
      return;
    }

    setIsUploading(true);
    try {
      await dataService.uploadProfileAvatar(selectedFile);
      setSelectedFile(null);
      setMessage('Profile avatar uploaded and linked to your Supabase profile.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload avatar.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleConfirmResetAvatar = async () => {
    setIsUploading(true);
    setMessage(null);
    setError(null);
    try {
      await dataService.clearProfileAvatar();
      setSelectedFile(null);
      setMessage('Profile avatar reset to initials.');
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset avatar.');
    } finally {
      setIsUploading(false);
      setConfirmRemove(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-3 border-b border-border-default">
        <h4 className="font-bold text-sm text-fg-primary flex items-center gap-2">
          <User className="w-4 h-4" />
          <span>Profile Avatar</span>
        </h4>
        <p className="text-xs text-fg-muted">
          Upload a PNG, JPEG, or WebP photo (max 2 MB) to the Supabase <code>avatars</code> bucket. Updates Navbar, Home, and Footer immediately.
        </p>
      </div>

      <div className="p-5 rounded-xl border border-border-default bg-bg-surface/40 flex flex-col sm:flex-row items-center gap-6">
        <ProfileAvatar
          size="lg"
          avatarUrl={avatarUrl}
          name={portfolioConfig.personal.name}
        />

        <form onSubmit={handleUpload} className="flex-1 w-full space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-fg-secondary mb-1.5">
              Select New Avatar Image
            </label>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                setError(null);
                setSelectedFile(e.target.files?.[0] || null);
              }}
              className="block w-full text-xs text-fg-secondary file:mr-3 file:px-3 file:py-1.5 file:rounded-lg file:border file:border-border-default file:bg-bg-primary file:text-fg-primary file:font-semibold hover:file:bg-bg-surface"
            />
          </div>

          {message && (
            <p className="text-xs font-medium text-fg-primary">{message}</p>
          )}
          {error && (
            <p className="text-xs font-medium text-status-error">{error}</p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={!selectedFile || isUploading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent-bg text-accent-fg font-semibold hover:bg-accent-hover transition disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{isUploading ? 'Saving...' : 'Upload & Save Avatar'}</span>
            </button>

            {avatarUrl && (
              <button
                type="button"
                disabled={isUploading}
                onClick={() => setConfirmRemove(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-default text-fg-secondary hover:text-status-error hover:border-status-error/50 font-semibold transition disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Remove Avatar</span>
              </button>
            )}
          </div>
        </form>
      </div>

      <ConfirmModal
        isOpen={confirmRemove}
        title="Remove profile avatar?"
        description="Your profile photo will be unlinked and the portfolio will revert to displaying your initials."
        confirmLabel="Remove Avatar"
        variant="danger"
        isLoading={isUploading}
        onConfirm={handleConfirmResetAvatar}
        onCancel={() => setConfirmRemove(false)}
      />
    </div>
  );
};
