'use client';

import { useState } from 'react';
import { VARIANTS, type Variant } from '@/lib/proposal';

type Props = {
  slug: string;
  jobTitle: string;
  initialVariant: Variant;
  initialText: string;
  appliedAt: string | null;
  appliedCount: number;
};

export default function ProposalPanel({ slug, jobTitle, initialVariant, initialText, appliedAt, appliedCount }: Props) {
  const [variant, setVariant] = useState<Variant>(initialVariant);
  const [text, setText] = useState(initialText);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [applied, setApplied] = useState<string | null>(appliedAt);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadVariant(next: Variant) {
    setVariant(next);
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/jobs/${encodeURIComponent(slug)}/proposal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variant: next }),
      });
      const data = (await res.json()) as { body?: string; error?: string; saved?: boolean };
      if (!res.ok || !data.body) throw new Error(data.error ?? 'تعذر توليد العرض');
      setText(data.body);
      setCopied(false);
      setMessage(data.saved === false ? 'العرض اتولد — الحفظ في القاعدة متوقف مؤقتًا' : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حصلت مشكلة');
    } finally {
      setBusy(false);
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setError('المتصفح رفض النسخ — علّم النص وانسخه يدوي');
    }
  }

  async function markApplied() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/jobs/${encodeURIComponent(slug)}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variant, body: text }),
      });
      const data = (await res.json()) as { applied_at?: string; error?: string };
      if (!res.ok || !data.applied_at) throw new Error(data.error ?? 'مش عارف أسجل التقديم');
      setApplied(data.applied_at);
      setMessage('اتسجل إنك قدّمت على الطلب ده');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حصلت مشكلة');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel" id="proposal">
      <div className="panel__head">
        <h2>العرض الجاهز</h2>
        <span className="note">{appliedCount > 0 ? `${appliedCount} عرض محفوظ` : 'عربي مصري بدون ترقيم'}</span>
      </div>
      <div className="tabs" role="tablist" aria-label="نوع العرض">
        {VARIANTS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={variant === item.id}
            onClick={() => loadVariant(item.id)}
            disabled={busy}
            title={item.hint}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="panel__body">
        <label className="hint" htmlFor="proposal-text">
          عدّل زي ما تحب قبل النسخ — النص ده عن «{jobTitle}»
        </label>
        <textarea
          id="proposal-text"
          className="proposal-text"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setCopied(false);
          }}
          spellCheck={false}
          aria-label="نص العرض"
        />
        <div className="proposal-actions">
          <button type="button" className="btn btn--solid" onClick={copyText} disabled={busy || !text.trim()}>
            {copied ? 'اتنسخ' : 'انسخ العرض'}
          </button>
          {applied ? (
            <span className="stamp">اتقدّم</span>
          ) : (
            <button type="button" className="btn" onClick={markApplied} disabled={busy}>
              قدّمت
            </button>
          )}
        </div>
        {message ? <p className="note">{message}</p> : null}
        {error ? <p className="status-line status-line--error">{error}</p> : null}
        <p className="note">مفيش إرسال تلقائي — العرض بيتنسخ وبتبعته انت من حسابك.</p>
      </div>
    </section>
  );
}
