'use client';

// Small pieces the tools are built from.
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useRoll } from '@/hooks/useRoll';
import { caretAfter, groupDigits } from '@/lib/numbers';
import type { GoldKarat } from '@/lib/types';
import { useApp } from './AppProvider';
import { Icon } from './icons';

/** The stamp struck on gold, with its karat. */
export function Hallmark({ karat }: Readonly<{ karat: GoldKarat }>) {
  return <span className="hallmark">{karat.toUpperCase()}</span>;
}

export const useKaratName = () => {
  const { t } = useApp();
  return (k: GoldKarat) => t(`عيار ${k.replace('k', '')}`, k.toUpperCase());
};

/** A "?" that opens a short explanation. */
export function Help({ children, className = '' }: Readonly<{ children: React.ReactNode; className?: string }>) {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    // Near the bottom of a phone the tab bar would cover it.
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.current?.querySelector('.bubble')?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <span ref={root} className={`help ${className}`}>
      <button type="button" className="help-button" aria-label={t('شرح', 'Help')} aria-expanded={open} aria-controls={id} onClick={() => setOpen(o => !o)}>
        <span>{t('؟', '?')}</span>
      </button>
      <span id={id} role="status">{open && <span className="bubble">{children}</span>}</span>
    </span>
  );
}

interface NumberInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit?: string;
  placeholder?: string;
  help?: React.ReactNode;
  /** The app's own figure, shown until someone types theirs. Leaving the field empty brings it back. */
  auto?: string;
}

/** The text box itself: groups thousands as you type and keeps the cursor in place. */
function NumberBox({ id, value, onChange, placeholder, whole }: Readonly<{
  id: string; value: string; onChange: (v: string) => void; placeholder?: string; whole?: boolean;
}>) {
  const ref = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  const [, redraw] = useState(0);

  useLayoutEffect(() => {
    if (caret.current === null || document.activeElement !== ref.current) return;
    ref.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  return (
    // Numbers run left to right in Arabic too, or the cursor lands on the wrong side.
    <input ref={ref} id={id} dir={value ? 'ltr' : undefined} inputMode={whole ? 'numeric' : 'decimal'} autoComplete="off" maxLength={18}
      value={groupDigits(value)} placeholder={placeholder}
      onChange={e => {
        const next = groupDigits(whole ? e.target.value.split('.')[0]! : e.target.value);
        caret.current = caretAfter(e.target.value, e.target.selectionStart ?? next.length, next);
        redraw(n => n + 1);
        onChange(next);
      }} />
  );
}

export function NumberInput({ label, value, onChange, unit, placeholder, help, auto }: Readonly<NumberInputProps>) {
  const id = useId();
  // Tapping in empties the box, with the app's figure as a hint, so typing never adds to it.
  const [editing, setEditing] = useState(false);
  return (
    <div className="field">
      <span className="field-label"><label htmlFor={id}>{label}</label>{help && <Help>{help}</Help>}</span>
      <span className={unit ? 'input has-unit' : 'input'} onFocus={() => setEditing(true)} onBlur={() => setEditing(false)}>
        <NumberBox id={id} value={value || (editing ? '' : auto ?? '')} placeholder={auto ?? placeholder} onChange={onChange} />
        {unit && <span className="input-unit">{unit}</span>}
      </span>
    </div>
  );
}

export function Stepper({ label, value, onChange, whole }: Readonly<{ label: string; value: string; onChange: (v: string) => void; whole?: boolean }>) {
  const { t } = useApp();
  const id = useId();
  const n = Number(value.replace(/,/g, '')) || 0;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="stepper">
        <button type="button" aria-label={t('قطعة أقل', 'One less')} disabled={n <= 1} onClick={() => onChange(groupDigits(String(Math.max(1, n - 1))))}>−</button>
        <NumberBox id={id} value={value} onChange={onChange} whole={whole} />
        <button type="button" aria-label={t('قطعة أكثر', 'One more')} onClick={() => onChange(groupDigits(String(n + 1)))}>+</button>
      </div>
    </div>
  );
}

export interface Option<T> { value: T; label: string }

export function Segmented<T extends string>({ label, options, value, onChange, help }: Readonly<{
  label: string; options: Option<T>[]; value: T; onChange: (v: T) => void; help?: React.ReactNode;
}>) {
  return (
    <div className="field">
      <span className="field-label"><span>{label}</span>{help && <Help>{help}</Help>}</span>
      <div className="segmented" role="group" aria-label={label}>
        {options.map(o => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>)}
      </div>
    </div>
  );
}

export function Chips({ label, options, value, onChange }: Readonly<{ label: string; options: Option<number>[]; value: number; onChange: (v: number) => void }>) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map(o => <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>)}
    </div>
  );
}

/** A figure that rolls to its new value. `decimals` defaults to the currency's. */
export function Roll({ value, decimals }: Readonly<{ value: number; decimals?: number }>) {
  const { money, market, ready, isBoard } = useApp();
  const shown = useRoll(value, `${market}${ready}${isBoard}`);
  return <span className="num">{money(shown, decimals)}</span>;
}

/** The answer on the gold plate. Screen readers hear the final figure only. */
export function Answer({ value, decimals, unit }: Readonly<{ value: number; decimals?: number; unit: string }>) {
  const { money } = useApp();
  return (
    <p className="answer">
      <span aria-hidden="true"><Roll value={value} decimals={decimals} /></span>
      <span className="sr-only" aria-live="polite">{money(value, decimals)}</span>
      {' '}<span className="answer-unit">{unit}</span>
    </p>
  );
}

export function Line({ label, children, strong }: Readonly<{ label: React.ReactNode; children: React.ReactNode; strong?: boolean }>) {
  return <div className={strong ? 'line line-strong' : 'line'}><dt>{label}</dt><dd>{children}</dd></div>;
}

/** A panel over the page: from the bottom on phones, centred on larger screens. */
export function Sheet({ open, onClose, title, children }: Readonly<{ open: boolean; onClose: () => void; title: React.ReactNode; children: React.ReactNode }>) {
  const { t } = useApp();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.documentElement.classList.toggle('no-scroll', open);
    return () => document.documentElement.classList.remove('no-scroll');
  }, [open]);

  return (
    <dialog ref={ref} className="sheet" aria-labelledby={titleId} onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      {open && (
        <div className="sheet-inner">
          <div className="sheet-head">
            <h2 id={titleId}>{title}</h2>
            <button type="button" className="icon-button" aria-label={t('إغلاق', 'Close')} onClick={onClose}><Icon name="close" size={20} /></button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
