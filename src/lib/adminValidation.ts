const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRequiredText(value: string, fieldLabel: string): string | null {
  if (!value.trim()) {
    return `${fieldLabel} is required.`;
  }
  return null;
}

export function validateOptionalUrl(
  rawValue: string,
  fieldLabel: string,
  options?: { allowMailtoOrAnchor?: boolean }
): string | null {
  const trimmed = rawValue.trim();
  if (!trimmed) return null;

  if (options?.allowMailtoOrAnchor) {
    if (
      trimmed.startsWith('mailto:') ||
      trimmed.startsWith('tel:') ||
      trimmed.startsWith('#')
    ) {
      return null;
    }
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return `${fieldLabel} must start with http:// or https://.`;
    }
    return null;
  } catch {
    return `${fieldLabel} is not a valid URL (include https://).`;
  }
}

export function validateOptionalEmail(rawValue: string, fieldLabel: string): string | null {
  const trimmed = rawValue.trim();
  if (!trimmed) return null;
  if (!EMAIL_PATTERN.test(trimmed)) {
    return `${fieldLabel} is not a valid email address.`;
  }
  return null;
}

export function validateAvatarFile(file: File | null): string | null {
  if (!file) return 'Please select an image file first.';
  const allowed = ['image/png', 'image/jpeg', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return 'Avatar must be a PNG, JPEG, or WebP image.';
  }
  const maxBytes = 2 * 1024 * 1024;
  if (file.size > maxBytes) {
    return 'Avatar image must be 2 MB or smaller.';
  }
  return null;
}

export function normalizeTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tags) {
    const cleaned = raw.trim().replace(/\s+/g, ' ');
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(cleaned);
    }
  }
  return out;
}

/**
 * Normalizes project tags / tech stack entries, collapsing legacy "Skill" / "Skills"
 * variants into the canonical "Agent Skills" tag with case-insensitive deduplication.
 */
export function normalizeProjectTags(tags: string[]): string[] {
  const mapped = tags.map((raw) => {
    const cleaned = raw.trim().replace(/\s+/g, ' ');
    const lower = cleaned.toLowerCase();
    if (lower === 'skill' || lower === 'skills' || lower === 'agent skills') {
      return 'Agent Skills';
    }
    return cleaned;
  });
  return normalizeTags(mapped);
}

export const MAX_PRICING_LABEL_LENGTH = 30;
export const MAX_PRICING_PRICE_LENGTH = 24;
export const MAX_PRICING_DESC_LENGTH = 140;

export function validateCommissionPricingTier(
  tier: { label: string; price: string; description?: string },
  index: number
): string | null {
  const tierNum = index + 1;
  const label = tier.label.trim();
  const price = tier.price.trim();
  const description = (tier.description || '').trim();

  if (!label && !price) return null; // Blank row filtered out on save

  if (!label) {
    return `Pricing Tier #${tierNum} requires a tier label (e.g. Academic Level).`;
  }
  if (!price) {
    return `Pricing Tier #${tierNum} ("${label}") requires a price (e.g. ₱2,500+).`;
  }
  if (label.length > MAX_PRICING_LABEL_LENGTH) {
    return `Pricing Tier #${tierNum} label must be ${MAX_PRICING_LABEL_LENGTH} characters or fewer.`;
  }
  if (price.length > MAX_PRICING_PRICE_LENGTH) {
    return `Pricing Tier #${tierNum} price must be ${MAX_PRICING_PRICE_LENGTH} characters or fewer (put scope notes in Description).`;
  }
  if (!/\d/.test(price)) {
    return `Pricing Tier #${tierNum} price must include a numeric amount (e.g. ₱2,500+ or $150+).`;
  }
  if (description.length > MAX_PRICING_DESC_LENGTH) {
    return `Pricing Tier #${tierNum} description must be ${MAX_PRICING_DESC_LENGTH} characters or fewer.`;
  }
  return null;
}

export function hasDuplicateName(
  candidate: string,
  existingNames: string[],
  excludeCurrent?: string
): boolean {
  const target = candidate.trim().toLowerCase();
  if (!target) return false;
  const exclude = excludeCurrent?.trim().toLowerCase();
  return existingNames.some((item) => {
    const lower = item.trim().toLowerCase();
    if (exclude && lower === exclude) return false;
    return lower === target;
  });
}
