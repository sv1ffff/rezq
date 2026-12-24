'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { parseBrief } from '@/lib/parse';

type SkillOption = { slug: string; name: string };

const CATEGORIES = ['متجر', 'لاندينج', 'إصلاح', 'داشبورد', 'تحسين', 'نقل', 'بورتفوليو', 'بوت', 'ويب'];

export default function AddJobForm({ skills }: { skills: SkillOption[] }) {
  const router = useRouter();
  const [raw, setRaw] = useState('');
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('ويب');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [duration, setDuration] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [extracted, setExtracted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  function extract() {
    const parsed = parseBrief(raw, url || null);
    setTitle(parsed.title);
    setCategory(parsed.category);
    setBudgetMin(parsed.budget_min ? String(parsed.budget_min) : '');
    setBudgetMax(parsed.budget_max ? String(parsed.budget_max) : '');
    setDuration(parsed.duration_days ? String(parsed.duration_days) : '');
    setPicked(parsed.required.map((item) => item.slug));
    if (!url && parsed.source_url) setUrl(parsed.source_url);
    setExtracted(true);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          body: raw,
          summary: raw.slice(0, 200),
          budget_min: budgetMin ? Number(budgetMin) : null,
          budget_max: budgetMax ? Number(budgetMax) : null,
          duration_days: duration ? Number(duration) : null,
          source_url: url || null,
          tech: picked.map((slug) => skills.find((skill) => skill.slug === slug)?.name ?? slug),
          required: picked.map((slug, index) => ({ slug, importance: index === 0 ? 3 : 2 })),
        }),
      });
      const data = (await res.json()) as { slug?: string; error?: string };
      if (!res.ok || !data.slug) throw new Error(data.error ?? 'مش عارف أضيف الطلب');
      router.push(`/job/${encodeURIComponent(data.slug)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حصلت مشكلة');
    } finally {
      setBusy(false);
    }
  }

  async function sync() {
    setBusy(true);
    setSyncMessage(null);
    setError(null);
    try {
      const res = await fetch('/api/sync', { method: 'POST' });
      const data = (await res.json()) as { fetched?: number; inserted?: number; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'السحب فشل');
      setSyncMessage(`جبت ${data.fetched ?? 0} طلب من Remotive وضفت ${data.inserted ?? 0} جديد`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حصلت مشكلة');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <form className="form" onSubmit={submit}>
        <div className="field">
          <label htmlFor="raw">نص الطلب أو اللينك</label>
          <span className="hint">الصق اللي العميل كاتبه زي ما هو — كل حاجة تتستخرج من النص</span>
          <textarea
            id="raw"
            className="textarea"
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            placeholder="مثال: مطلوب متجر شوبيفاي لمحل عبايات، الميزانية ٨٠٠٠ جنيه، التسليم في ٢١ يوم، الدفع عند الاستلام وربط شحن"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="url">لينك الطلب (اختياري)</label>
          <input
            id="url"
            className="input"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://..."
            inputMode="url"
          />
        </div>

        <div>
          <button type="button" className="btn btn--ghost" onClick={extract} disabled={!raw.trim()}>
            استخرج التفاصيل من النص
          </button>
          {extracted ? <p className="note">راجع الحقول اللي تحت وعدّل أي حاجة قبل الحفظ</p> : null}
        </div>

        <div className="field">
          <label htmlFor="title">العنوان</label>
          <input id="title" className="input" value={title} onChange={(event) => setTitle(event.target.value)} required />
        </div>

        <div className="row-2">
          <div className="field">
            <label htmlFor="category">التصنيف</label>
            <select id="category" className="select" value={category} onChange={(event) => setCategory(event.target.value)}>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="duration">المدة بالأيام</label>
            <input
              id="duration"
              className="input"
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              inputMode="numeric"
            />
          </div>
        </div>

        <div className="row-2">
          <div className="field">
            <label htmlFor="bmin">أقل ميزانية (جنيه)</label>
            <input id="bmin" className="input" value={budgetMin} onChange={(event) => setBudgetMin(event.target.value)} inputMode="numeric" />
          </div>
          <div className="field">
            <label htmlFor="bmax">أعلى ميزانية (جنيه)</label>
            <input id="bmax" className="input" value={budgetMax} onChange={(event) => setBudgetMax(event.target.value)} inputMode="numeric" />
          </div>
        </div>

        <div className="field">
          <label>المهارات المطلوبة</label>
          <div className="chips">
            {skills.map((skill) => {
              const active = picked.includes(skill.slug);
              return (
                <button
                  key={skill.slug}
                  type="button"
                  className="chip"
                  aria-pressed={active}
                  onClick={() =>
                    setPicked((current) =>
                      current.includes(skill.slug) ? current.filter((item) => item !== skill.slug) : [...current, skill.slug],
                    )
                  }
                >
                  {skill.name}
                </button>
              );
            })}
          </div>
        </div>

        {error ? <p className="status-line status-line--error">{error}</p> : null}

        <div>
          <button type="submit" className="btn btn--solid" disabled={busy}>
            {busy ? 'بيتحفظ' : 'أضف للجرنال'}
          </button>
        </div>
      </form>

      <div className="section-head">
        <h2>مصادر مسموحة</h2>
        <p>من غير scraping</p>
      </div>
      <p className="lede" style={{ fontSize: 16 }}>
        الجرنال بياخد الطلبات من مسارين: اللصق اليدوي اللي فوق، وسحب من واجهات عامة مسموحة.
        مسموح نسحب من Remotive لأنه بينشر API عام للاستخدام مع ذكر المصدر، وممنوع نسحب من خمسات
        أو مستقل أو أي موقع بيمنع ده في robots.txt أو شروطه.
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingBottom: 40 }}>
        <button type="button" className="btn" onClick={sync} disabled={busy}>
          اسحب طلبات من Remotive
        </button>
        {syncMessage ? <span className="status-line">{syncMessage}</span> : null}
      </div>
    </div>
  );
}
