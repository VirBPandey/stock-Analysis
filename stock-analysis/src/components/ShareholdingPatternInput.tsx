import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ShareholdingEntry } from '../types';
import {
  SHAREHOLDING_CATEGORIES,
  getShareholdingTotal,
  isShareholdingTotalValid,
  isShareholdingTextValid,
  parseShareholdingPattern,
  serializeShareholdingPattern,
} from '../utils/shareholdingUtils';

interface ShareholdingPatternInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidityChange?: (isValid: boolean) => void;
}

const colors = ['#4f46e5', '#0ea5e9', '#14b8a6', '#f59e0b', '#ec4899', '#64748b'];

const ShareholdingPatternInput: React.FC<ShareholdingPatternInputProps> = ({
  value,
  onChange,
  onValidityChange,
}) => {
  const parsed = useMemo(() => parseShareholdingPattern(value), [value]);
  const [entries, setEntries] = useState<ShareholdingEntry[]>(
    parsed || SHAREHOLDING_CATEGORIES.map(category => ({ category, percentage: 0 }))
  );
  const [fallbackText, setFallbackText] = useState(value);
  const [structuredMode, setStructuredMode] = useState(false);
  const localValueRef = useRef<string | null>(null);

  useEffect(() => {
    if (localValueRef.current === value) {
      localValueRef.current = null;
      return;
    }

    localValueRef.current = null;
    const nextParsed = parseShareholdingPattern(value);

    if (nextParsed) {
      setEntries(nextParsed);
      setFallbackText(value);
      setStructuredMode(true);
      onValidityChange?.(isShareholdingTotalValid(nextParsed));
      return;
    }

    setEntries(SHAREHOLDING_CATEGORIES.map(category => ({ category, percentage: 0 })));
    setFallbackText(value);
    setStructuredMode(false);
    onValidityChange?.(isShareholdingTextValid(value));
  }, [value, onValidityChange]);

  const total = getShareholdingTotal(entries);
  const valid = structuredMode
    ? isShareholdingTotalValid(entries)
    : isShareholdingTextValid(value);

  useEffect(() => {
    onValidityChange?.(valid);
  }, [valid, onValidityChange]);

  const updateEntry = (category: ShareholdingEntry['category'], rawValue: string) => {
    const percentage = rawValue === '' ? 0 : Math.min(100, Math.max(0, Number(rawValue)));
    if (!Number.isFinite(percentage)) return;

    const next = entries.map(entry =>
      entry.category === category ? { ...entry, percentage } : entry
    );
    const serialized = serializeShareholdingPattern(next);
    localValueRef.current = serialized;
    setStructuredMode(true);
    setEntries(next);
    setFallbackText(serialized);
    onChange(serialized);
    onValidityChange?.(isShareholdingTotalValid(next));
  };

  const updateFallback = (text: string) => {
    localValueRef.current = text;
    setStructuredMode(false);
    setFallbackText(text);
    onChange(text);
    onValidityChange?.(isShareholdingTextValid(text));
  };

  return (
    <div className="shareholding-editor" style={{ gridColumn: '1 / -1' }}>
      <div className="shareholding-editor-header">
        <strong>Shareholding Pattern</strong>
        <span className={`shareholding-total ${valid ? 'valid' : 'invalid'}`}>
          Total: {total.toFixed(2).replace(/\.?0+$/, '')}%
        </span>
      </div>

      <div className="shareholding-fields">
        {SHAREHOLDING_CATEGORIES.map(category => {
          const entry = entries.find(item => item.category === category);
          return (
            <label key={category} className="shareholding-field">
              <span>{category}</span>
              <div className="shareholding-percent-input">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={entry?.percentage || ''}
                  onChange={event => updateEntry(category, event.target.value)}
                  aria-label={`${category} percentage`}
                  aria-invalid={!valid && structuredMode}
                />
                <span>%</span>
              </div>
            </label>
          );
        })}
      </div>

      <div className="shareholding-preview" aria-label="Shareholding percentage preview">
        <div className="shareholding-bar">
          {entries.map((entry, index) => (
            entry.percentage > 0 && (
              <span
                key={entry.category}
                title={`${entry.category}: ${entry.percentage}%`}
                style={{
                  width: `${entry.percentage}%`,
                  backgroundColor: colors[SHAREHOLDING_CATEGORIES.indexOf(entry.category)],
                }}
              />
            )
          ))}
        </div>
        <table className="shareholding-summary">
          <tbody>
            {entries.map((entry, index) => (
              entry.percentage > 0 && (
                <tr key={entry.category}>
                  <td>
                    <span
                      className="shareholding-color"
                      style={{ backgroundColor: colors[index] }}
                    />
                    {entry.category}
                  </td>
                  <td>{entry.percentage}%</td>
                </tr>
              )
            ))}
          </tbody>
        </table>
      </div>

      {!valid && structuredMode && (
        <div className="shareholding-validation" role="alert">
          Categories must total exactly 100%.
        </div>
      )}

      <details className="shareholding-fallback">
        <summary>Free-text fallback</summary>
        <textarea
          rows={2}
          value={fallbackText}
          onChange={event => updateFallback(event.target.value)}
          placeholder="Existing or custom shareholding text"
          aria-label="Shareholding free text"
        />
      </details>
    </div>
  );
};

export default ShareholdingPatternInput;
