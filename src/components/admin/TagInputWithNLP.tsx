import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, RefreshCw, Sparkles, X } from 'lucide-react';
import { suggestTagsFromText, TagContext } from '../../lib/tagSuggester';
import { normalizeTags } from '../../lib/adminValidation';

interface TagInputWithNLPProps {
  label?: string;
  tags: string[];
  onChange: (nextTags: string[]) => void;
  sourceText: string;
  context: TagContext;
  autoPopulate?: boolean;
  placeholder?: string;
}

export const TagInputWithNLP: React.FC<TagInputWithNLPProps> = ({
  label = 'Tags (NLP Auto-Suggested — Editable)',
  tags,
  onChange,
  sourceText,
  context,
  autoPopulate = true,
  placeholder = 'Type a tag and press Enter...',
}) => {
  const [draft, setDraft] = useState('');
  const [manualOverride, setManualOverride] = useState(false);
  const lastAutoSignature = useRef<string>('');

  const suggestedAll = useMemo(
    () =>
      suggestTagsFromText({
        text: sourceText,
        context,
        existingTags: [],
        maxTags: 6,
      }),
    [sourceText, context]
  );

  // Auto-populate tags from NLP while the user hasn't manually edited tags
  useEffect(() => {
    if (!autoPopulate || manualOverride) return;
    const signature = suggestedAll.join('|');
    if (signature === lastAutoSignature.current) return;
    lastAutoSignature.current = signature;
    if (suggestedAll.length > 0) {
      onChange(suggestedAll);
    }
  }, [autoPopulate, manualOverride, suggestedAll, onChange]);

  const remainingSuggestions = useMemo(() => {
    const activeSet = new Set(tags.map((t) => t.toLowerCase()));
    return suggestedAll.filter((s) => !activeSet.has(s.toLowerCase()));
  }, [suggestedAll, tags]);

  const addDraftTags = (raw: string) => {
    const pieces = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (pieces.length === 0) return;
    setManualOverride(true);
    onChange(normalizeTags([...tags, ...pieces]));
    setDraft('');
  };

  const handleRemove = (tagToRemove: string) => {
    setManualOverride(true);
    onChange(tags.filter((t) => t.toLowerCase() !== tagToRemove.toLowerCase()));
  };

  const handleAddSuggestion = (tag: string) => {
    setManualOverride(true);
    onChange(normalizeTags([...tags, tag]));
  };

  const handleApplyAllSuggestions = () => {
    setManualOverride(true);
    onChange(normalizeTags([...tags, ...remainingSuggestions]));
  };

  const handleRerunNlp = () => {
    setManualOverride(false);
    lastAutoSignature.current = suggestedAll.join('|');
    onChange(suggestedAll);
  };

  return (
    <div className="space-y-2 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="font-semibold text-fg-secondary inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-fg-muted" />
          <span>{label}</span>
        </label>
        <button
          type="button"
          onClick={handleRerunNlp}
          disabled={suggestedAll.length === 0}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-fg-muted hover:text-fg-primary transition disabled:opacity-40"
          title="Re-generate tags automatically from your text"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Auto-fill NLP</span>
        </button>
      </div>

      {/* Active Editable Tag Chips + Inline Input */}
      <div className="p-2 rounded-lg border border-border-default bg-bg-primary flex flex-wrap items-center gap-1.5 min-h-[38px]">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border border-border-default bg-bg-surface text-fg-primary"
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => handleRemove(tag)}
              aria-label={`Remove tag ${tag}`}
              className="text-fg-muted hover:text-status-error transition"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              addDraftTags(draft);
            } else if (e.key === 'Backspace' && !draft && tags.length > 0) {
              handleRemove(tags[tags.length - 1]);
            }
          }}
          onBlur={() => {
            if (draft.trim()) addDraftTags(draft);
          }}
          placeholder={tags.length === 0 ? placeholder : 'Add tag...'}
          className="flex-1 min-w-[120px] bg-transparent text-xs text-fg-primary placeholder:text-fg-muted focus:outline-none px-1 py-0.5"
        />
      </div>

      {/* Unapplied NLP Suggestions */}
      {remainingSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-fg-muted">
            Suggested:
          </span>
          {remainingSuggestions.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => handleAddSuggestion(tag)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] border border-dashed border-border-strong text-fg-secondary hover:text-fg-primary hover:bg-bg-primary transition"
            >
              <Plus className="w-2.5 h-2.5" />
              <span>{tag}</span>
            </button>
          ))}
          {remainingSuggestions.length > 1 && (
            <button
              type="button"
              onClick={handleApplyAllSuggestions}
              className="text-[11px] font-semibold text-fg-primary underline underline-offset-2 hover:opacity-80 ml-1"
            >
              Add all
            </button>
          )}
        </div>
      )}
    </div>
  );
};
