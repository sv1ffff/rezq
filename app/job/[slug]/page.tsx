import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import ProposalPanel from '@/components/ProposalPanel';
import JournalMotion from '@/components/JournalMotion';
import { getApplication, getJobBySlug, listProposals, listSkills } from '@/lib/queries';
import { scoreJob } from '@/lib/score';
import { generateProposal, type Variant } from '@/lib/proposal';
import { arMoney, arPercent, budgetLabel, durationLabel, formatClock, formatLongDate, timeAgo, toArabicDigits } from '@/lib/format';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await getJobBySlug(params.slug);
  if (!job) return { title: 'طلب مش موجود' };
  return {
    title: job.title,
    description: job.summary,
    openGraph: { title: job.title, description: job.summary, type: 'article' },
  };
}

export default async function JobPage({ params }: Props) {
  const job = await getJobBySlug(params.slug);
  if (!job) notFound();

  const [skills, proposals, application] = await Promise.all([
    listSkills(),
    listProposals(job.id),
    getApplication(job.id),
  ]);

  const score = scoreJob(job, skills);
  const latest = proposals[0];
  const variant: Variant = (latest?.variant as Variant) ?? 'direct';
  const text = latest?.body ?? generateProposal(job, variant);
  const posted = new Date(job.posted_at);

  return (
    <main className="article">
      <JournalMotion />
      <div className="crumb">
        <Link href="/journal">جرنال النهاردة</Link> / {job.category} / {job.client ?? 'عميل'}
      </div>

      <header className="article__head">
        <h1 className="article__title">{job.title}</h1>
        <div className="article__byline">
          <span>المصدر: {job.source_label ?? 'مضاف يدوي'}</span>
          <span>نُشر {formatLongDate(posted)} · {formatClock(posted)}</span>
          <span>{timeAgo(job.posted_at)}</span>
          {job.location ? <span>{job.location}</span> : null}
          {job.source_url ? (
            <a className="aside-link" href={job.source_url} rel="noreferrer nofollow" target="_blank">
              لينك الطلب الأصلي
            </a>
          ) : null}
        </div>
      </header>

      <div className="article__grid">
        <div>
          <div className="facts">
            <div>
              <span className="fact__label">الميزانية</span>
              <span className="fact__value">{budgetLabel(job.budget_min, job.budget_max)}</span>
            </div>
            <div>
              <span className="fact__label">المدة</span>
              <span className="fact__value">{durationLabel(job.duration_days)}</span>
            </div>
            <div>
              <span className="fact__label">التصنيف</span>
              <span className="fact__value">{job.category}</span>
            </div>
            <div>
              <span className="fact__label">العميل</span>
              <span className="fact__value">{job.client ?? 'غير مذكور'}</span>
            </div>
          </div>

          <div className="article__body">
            {job.body.split('\n').filter(Boolean).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="section-head" style={{ marginTop: 30 }}>
            <h2>المهارات المطلوبة</h2>
            <p>من ملف مهاراتك</p>
          </div>
          <ul className="breakdown" style={{ marginTop: 0 }}>
            {score.parts.map((part) => (
              <li key={part.slug}>
                <span>
                  {part.nameAr}
                  {part.importance >= 3 ? ' (أساسية)' : ''}
                  <span className="bar">
                    <i data-bar={part.coverage} />
                  </span>
                </span>
                <span>{toArabicDigits(part.weight)}/١٠</span>
              </li>
            ))}
          </ul>
        </div>

        <aside className="side">
          <section className="panel">
            <div className="panel__head">
              <h2>درجة التوافق</h2>
              <span className="note">{job.category}</span>
            </div>
            <div className="panel__body">
              <div className="score-big">
                {arPercent(score.total)} <small>من ١٠٠</small>
              </div>
              <ul className="breakdown">
                <li>
                  <span>المهارات (٧٥٪)</span>
                  <span>{arPercent(score.skillScore * 100)}</span>
                  <span className="bar">
                    <i data-bar={score.skillScore} />
                  </span>
                </li>
                <li>
                  <span>الميزانية (١٥٪)</span>
                  <span>{arPercent(score.budgetFit * 100)}</span>
                  <span className="bar">
                    <i data-bar={score.budgetFit} />
                  </span>
                </li>
                <li>
                  <span>المدة (١٠٪)</span>
                  <span>{arPercent(score.durationFit * 100)}</span>
                  <span className="bar">
                    <i data-bar={score.durationFit} />
                  </span>
                </li>
              </ul>
              <p className="note">
                {arMoney(score.budget)} مقابل {toArabicDigits(score.estDays)} يوم شغل على{' '}
                {arMoney(score.rate)} لليوم.
                {score.gaps.length ? ` أضعف نقطة: ${score.gaps.join(' و ')}.` : ' مفيش فجوة واضحة في المهارات.'}
              </p>
              <p className="note">
                <Link href="/how" className="aside-link">
                  إزاي الدرجة بتتحسب
                </Link>
              </p>
            </div>
          </section>

          <ProposalPanel
            slug={job.slug}
            jobTitle={job.title}
            initialVariant={variant}
            initialText={text}
            appliedAt={application?.applied_at ?? null}
            appliedCount={proposals.length}
          />
        </aside>
      </div>
    </main>
  );
}
