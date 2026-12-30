import React, { useEffect, useRef } from 'react';
import { ArrowRight, ExternalLink, Mail, X } from 'lucide-react';
import { ContactSettings } from '../../types';
import { resolveLatestMostActiveContact } from '../../lib/contactSettings';

export type SignboardVariant = 'desktop' | 'mobile-drop' | 'menu-hanging';

interface LookingForSignboardProps {
  contactSettings?: ContactSettings | null;
  variant?: SignboardVariant;
  triggerSwingKey?: number;
  onJumpToFooter?: () => void;
  onActionClick?: () => void;
  onDismiss?: () => void;
}

const isMailtoOrAnchor = (url: string): boolean =>
  url.startsWith('mailto:') || url.startsWith('tel:') || url.startsWith('#');

export const LookingForSignboard: React.FC<LookingForSignboardProps> = ({
  contactSettings,
  variant = 'desktop',
  triggerSwingKey = 0,
  onJumpToFooter,
  onActionClick,
  onDismiss,
}) => {
  const showLookingFor = Boolean(
    contactSettings?.lookingForEnabled && contactSettings?.lookingForStatus
  );

  const plaqueRef = useRef<HTMLDivElement | null>(null);
  const impulseRef = useRef<number>(0);
  const impulseVelRef = useRef<number>(0);

  // Trigger a damped pendulum swing whenever triggerSwingKey increments (drop-in or menu open)
  useEffect(() => {
    if (triggerSwingKey > 0) {
      impulseRef.current = 6.5;
      impulseVelRef.current = 0;
    }
  }, [triggerSwingKey]);

  // Pendulum sway: pointer/mouse-following tilt + gentle ambient breeze + damped entrance impulse
  useEffect(() => {
    if (!showLookingFor || typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let targetNx = 0;
    let currentNx = 0;
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent | MouseEvent) => {
      if (window.innerWidth <= 0) return;
      const normalized = (e.clientX / window.innerWidth) * 2 - 1;
      targetNx = Math.max(-1, Math.min(1, normalized));
    };

    const handleLeave = () => {
      targetNx = 0;
    };

    const isCompact = variant !== 'desktop';
    const breezeAmp = isCompact ? 1.05 : 0.6;
    const breezeSpeed = isCompact ? 0.0017 : 0.0014;
    const maxTilt = isCompact ? 4.8 : 4.5;
    const maxShift = isCompact ? 4.2 : 5;

    const tick = (time: number) => {
      currentNx += (targetNx - currentNx) * 0.08;

      // Spring-damper for entrance swing
      impulseVelRef.current = (impulseVelRef.current - impulseRef.current * 0.06) * 0.9;
      impulseRef.current += impulseVelRef.current;

      const breezeDeg = Math.sin(time * breezeSpeed) * breezeAmp;
      // Negative rotation around origin-top swings the bottom lightly toward the cursor side
      const rotateDeg = -currentNx * maxTilt + breezeDeg + impulseRef.current;
      const shiftX = currentNx * maxShift;

      if (plaqueRef.current) {
        plaqueRef.current.style.transform = `translate3d(${shiftX.toFixed(2)}px, 0, 0) rotate(${rotateDeg.toFixed(2)}deg)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    window.addEventListener('blur', handleLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('blur', handleLeave);
      window.cancelAnimationFrame(rafId);
      if (plaqueRef.current) {
        plaqueRef.current.style.transform = '';
      }
    };
  }, [showLookingFor, variant]);

  if (!showLookingFor || !contactSettings?.lookingForStatus) {
    return null;
  }

  const latestMostActive = resolveLatestMostActiveContact(contactSettings);
  const explicitLookingForContactUrl = (contactSettings.lookingForContactUrl || '').trim();
  const lookingForContactUrl = explicitLookingForContactUrl || latestMostActive?.href;
  const lookingForContactTitle =
    !explicitLookingForContactUrl && latestMostActive
      ? `Reach out via ${latestMostActive.label} (Mostly Active)`
      : undefined;

  const isDesktop = variant === 'desktop';
  const isMobileDrop = variant === 'mobile-drop';

  const wrapperWidthClass = isDesktop
    ? 'w-full max-w-xs lg:max-w-[290px]'
    : isMobileDrop
    ? 'w-[225px] sm:w-[250px]'
    : 'w-[224px] sm:w-[248px]';

  const plaqueClasses = isDesktop
    ? 'relative w-full p-5 pt-6 rounded-2xl border-2 border-border-strong bg-bg-surface/85 shadow-lg origin-top will-change-transform motion-reduce:transform-none space-y-3.5 text-left'
    : isMobileDrop
    ? 'relative w-full p-3.5 pt-4 rounded-xl border-2 border-border-strong bg-bg-surface/95 backdrop-blur-md shadow-2xl origin-top will-change-transform motion-reduce:transform-none space-y-2.5 text-left'
    : 'relative w-full p-3.5 pt-4 rounded-xl border-2 border-border-strong bg-bg-surface/95 backdrop-blur-md shadow-xl origin-top will-change-transform motion-reduce:transform-none space-y-2.5 text-left';

  const trimmedUrl = (lookingForContactUrl || '').trim();

  const renderAction = () => {
    const btnClasses = isDesktop
      ? 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition w-full justify-center'
      : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-bg text-accent-fg text-xs font-semibold hover:bg-accent-hover transition w-full justify-center';

    if (trimmedUrl) {
      const sameTab = isMailtoOrAnchor(trimmedUrl);
      return (
        <a
          href={trimmedUrl}
          title={lookingForContactTitle}
          target={sameTab ? undefined : '_blank'}
          rel={sameTab ? undefined : 'noopener noreferrer'}
          onClick={() => onActionClick?.()}
          className={btnClasses}
        >
          <span>Reach Out</span>
          {sameTab ? (
            <Mail className="w-3.5 h-3.5" />
          ) : (
            <ExternalLink className="w-3.5 h-3.5" />
          )}
        </a>
      );
    }

    return (
      <button
        type="button"
        onClick={() => {
          onActionClick?.();
          onJumpToFooter?.();
        }}
        className={btnClasses}
      >
        <span>Reach Out</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    );
  };

  return (
    <div className={`${wrapperWidthClass} flex flex-col items-center`}>
      {/* Twin Suspension Cords (with top mounting pins on desktop, flush under navbar/menu on mobile) */}
      <div className="w-3/4 flex items-end justify-between px-4" aria-hidden="true">
        <div className="flex flex-col items-center">
          {isDesktop && (
            <span className="w-2 h-2 rounded-full bg-border-strong border border-bg-primary shadow-sm" />
          )}
          <span
            className={`w-px bg-border-strong ${
              isDesktop ? 'h-5 sm:h-6' : isMobileDrop ? 'h-4' : 'h-5'
            }`}
          />
        </div>
        <div className="flex flex-col items-center">
          {isDesktop && (
            <span className="w-2 h-2 rounded-full bg-border-strong border border-bg-primary shadow-sm" />
          )}
          <span
            className={`w-px bg-border-strong ${
              isDesktop ? 'h-5 sm:h-6' : isMobileDrop ? 'h-4' : 'h-5'
            }`}
          />
        </div>
      </div>

      {/* Hanging Plaque */}
      <div ref={plaqueRef} className={plaqueClasses}>
        {/* Top-Corner Eyelet Rings */}
        <span
          aria-hidden="true"
          className={`absolute rounded-full border-2 border-border-strong bg-bg-primary ${
            isDesktop ? 'top-2.5 left-4 w-2.5 h-2.5' : 'top-2 left-3 w-2 h-2'
          }`}
        />
        <span
          aria-hidden="true"
          className={`absolute rounded-full border-2 border-border-strong bg-bg-primary ${
            isDesktop ? 'top-2.5 right-4 w-2.5 h-2.5' : 'top-2 right-3 w-2 h-2'
          }`}
        />

        {/* Optional Retract Button on Mobile Overlapping Drop-In */}
        {isMobileDrop && onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Hide availability signboard"
            title="Hide signboard"
            className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full border border-border-strong bg-bg-primary text-fg-secondary hover:text-fg-primary hover:bg-bg-surface shadow-md inline-flex items-center justify-center transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        <div className={isDesktop ? 'space-y-1.5' : 'space-y-1'}>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-fg-muted">
            <span
              className={`rounded-full bg-fg-primary motion-safe:animate-pulse shrink-0 ${
                isDesktop ? 'w-2 h-2' : 'w-1.5 h-1.5'
              }`}
            />
            <span>Currently Available</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`font-extrabold tracking-tight text-fg-primary ${
                isDesktop ? 'text-base' : 'text-xs'
              }`}
            >
              LOOKING FOR
            </span>
            <span
              className={`inline-flex items-center rounded-md bg-accent-bg text-accent-fg font-black tracking-wider ${
                isDesktop ? 'px-2.5 py-0.5 text-sm' : 'px-2 py-0.5 text-xs'
              }`}
            >
              {contactSettings.lookingForStatus}
            </span>
          </div>

          {contactSettings.lookingForNote && (
            <p
              className={`text-fg-secondary leading-relaxed ${
                isDesktop ? 'text-xs' : 'text-[11px]'
              }`}
            >
              {contactSettings.lookingForNote}
            </p>
          )}
        </div>

        {renderAction()}
      </div>
    </div>
  );
};
