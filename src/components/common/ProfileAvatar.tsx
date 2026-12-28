import React, { useEffect, useState } from 'react';
import { portfolioConfig } from '../../../portfolio.config';

interface ProfileAvatarProps {
  avatarUrl?: string | null;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const getInitials = (fullName: string): string => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  avatarUrl,
  name = portfolioConfig.personal.name,
  size = 'sm',
  className = '',
}) => {
  const resolvedUrl = (avatarUrl || portfolioConfig.personal.profileImage || '').trim();
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [resolvedUrl]);

  const sizeClasses =
    size === 'lg'
      ? 'w-20 h-20 sm:w-24 sm:h-24 text-xl sm:text-2xl'
      : size === 'md'
      ? 'w-11 h-11 text-sm'
      : 'w-9 h-9 text-xs';

  if (resolvedUrl && !hasError) {
    return (
      <img
        src={resolvedUrl}
        alt={name}
        onError={() => setHasError(true)}
        className={`${sizeClasses} rounded-full object-cover border border-border-default bg-bg-surface shrink-0 ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${sizeClasses} rounded-full border border-border-default bg-bg-surface text-fg-primary font-bold tracking-tight inline-flex items-center justify-center shrink-0 select-none ${className}`}
    >
      {getInitials(name)}
    </span>
  );
};
