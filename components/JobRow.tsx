import Link from 'next/link';
import type { Job } from '@/lib/types';
import type { JobScore } from '@/lib/score';
import { arNumber, arPercent, budgetLabel, durationLabel, timeAgo } from '@/lib/format';

export default function JobRow({
  job,
  score,
  lead = false,
}: {
  job: Job;
  score: JobScore;
  lead?: boolean;
}) {
  const tone = score.total >= 75 ? 'high' : score.total >= 55 ? 'mid' : 'low';
  const applied = job.status === 'applied';

  return (
    <li className={lead ? 'job-row job-row--lead' : 'job-row'} data-row>
      <div className="job-row__main">
        <div className="job-row__meta">
          <span>{job.category}</span>
          <span className="sep">·</span>
          <span>{job.source_label ?? 'مضاف يدوي'}</span>
          <span className="sep">·</span>
          <span>{timeAgo(job.posted_at)}</span>
          <span className="sep">·</span>
          <span>{job.location ?? 'عن بعد'}</span>
        </div>
        <h3 className="job-row__title">
          <Link href={`/job/${job.slug}`}>{job.title}</Link>
        </h3>
        <p className="job-row__summary">{job.summary}</p>
        <div className="job-row__tech">
          {job.tech.slice(0, 4).map((item) => (
            <span key={item}>{item}</span>
          ))}
          <span>{budgetLabel(job.budget_min, job.budget_max)}</span>
          <span>{durationLabel(job.duration_days)}</span>
        </div>
      </div>
      <div className="job-row__aside">
        <span className={`score score--${tone}`}>{arPercent(score.total)}</span>
        <span className="score-label">توافق</span>
        {applied ? (
          <span className="stamp">اتقدّم</span>
        ) : (
          <Link className="aside-link" href={`/job/${job.slug}#proposal`}>
            عرض جاهز
          </Link>
        )}
      </div>
    </li>
  );
}
