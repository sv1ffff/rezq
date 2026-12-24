import Link from 'next/link';
import JobRow from '@/components/JobRow';
import JournalMotion from '@/components/JournalMotion';
import { countApplied, getDataMode, listJobs, listSkills } from '@/lib/queries';
import { scoreJob } from '@/lib/score';
import { arNumber, arPercent, dayKey, formatLongDate, toArabicDigits } from '@/lib/format';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

type Search = { cat?: string; src?: string; sort?: string };

export default async function JournalPage({ searchParams }: { searchParams: Search }) {
  const category = searchParams.cat ?? 'الكل';
  const source = searchParams.src ?? 'all';
  const sort = searchParams.sort ?? 'score';

  const [mode, jobs, skills, appliedCount] = await Promise.all([
    getDataMode(),
    listJobs({ category, source, limit: 80 }),
    listSkills(),
    countApplied(),
  ]);

  const scored = jobs
    .map((job) => ({ job, score: scoreJob(job, skills) }))
    .sort((a, b) => (sort === 'new' ? +new Date(b.job.posted_at) - +new Date(a.job.posted_at) : b.score.total - a.score.total));

  const today = dayKey(new Date());
  const todaysJobs = jobs.filter((job) => dayKey(new Date(job.posted_at)) === today);
  const topScore = scored[0]?.score.total ?? 0;
  const budgets = jobs.map((job) => job.budget_max ?? job.budget_min ?? 0).filter((value) => value > 0);
  const avgBudget = budgets.length ? Math.round(budgets.reduce((sum, value) => sum + value, 0) / budgets.length) : 0;
  const categories = ['الكل', ...Array.from(new Set(jobs.map((job) => job.category)))];

  const lead = scored[0];
  const rest = scored.slice(1);

  const filterHref = (patch: Partial<Search>) => {
    const params = new URLSearchParams();
    const next = { cat: category, src: source, sort, ...patch };
    if (next.cat && next.cat !== 'الكل') params.set('cat', next.cat);
    if (next.src && next.src !== 'all') params.set('src', next.src);
    if (next.sort && next.sort !== 'score') params.set('sort', next.sort);
    const query = params.toString();
    return query ? `/?${query}` : '/';
  };

  return (
    <main>
      <JournalMotion />

      {mode === 'snapshot' ? (
        <p className="status-line" style={{ marginTop: 16 }}>
          الجرنال دلوقتي شغال على آخر نسخة محفوظة من الطلبات — القراءة الحية والحفظ على D1 موقوفين
          مؤقتًا لحد ما حد الاستخدام اليومي للحساب يرجع، وبعدها الداتا بترجع تتحدّث لوحدها
        </p>
      ) : null}

      <section className="stats" aria-label="أرقام العدد">
        <div className="stat">
          <span className="stat__value" data-count={todaysJobs.length}>
            {toArabicDigits(todaysJobs.length)}
          </span>
          <span className="stat__label">طلب نزل النهاردة</span>
        </div>
        <div className="stat">
          <span className="stat__value" data-count={topScore} data-suffix="٪">
            {arPercent(topScore)}
          </span>
          <span className="stat__label">أعلى توافق في العدد</span>
        </div>
        <div className="stat">
          <span className="stat__value" data-count={avgBudget}>
            {arNumber(avgBudget)}
            <small> جنيه</small>
          </span>
          <span className="stat__label">متوسط الميزانية</span>
        </div>
        <div className="stat">
          <span className="stat__value" data-count={appliedCount}>
            {toArabicDigits(appliedCount)}
          </span>
          <span className="stat__label">عرض اتبعت</span>
        </div>
      </section>

      <p className="lede">
        {scored.length > 0 ? (
          <>
            النهاردة <b>{toArabicDigits(jobs.length)}</b> طلب في الجرنال، أعلاها توافق{' '}
            <b>{arPercent(topScore)}</b> على {lead.job.title.split(' ').slice(0, 4).join(' ')}. كل طلب
            جنبه درجة محسوبة من مهاراتك الحقيقية وعرض عربي جاهز تعدّله قبل ما تبعته.
          </>
        ) : (
          <>مفيش طلبات في الجرنال بالفلتر ده. جرّب «الكل» أو أضف طلب بنفسك.</>
        )}
      </p>

      <nav className="nav" aria-label="أقسام الموقع">
        <Link href="/journal" aria-current="page">
          جرنال النهاردة
        </Link>
        <Link href="/add">أضف طلب</Link>
        <Link href="/how">إزاي الدرجة بتتحسب</Link>
        <Link href="/?sort=new">الأحدث</Link>
      </nav>

      <div className="section-head">
        <h2>طلبات العدد</h2>
        <p>{formatLongDate(new Date())}</p>
      </div>

      <div className="filters" aria-label="فلاتر">
        {categories.map((item) => (
          <Link key={item} href={filterHref({ cat: item })} aria-current={item === category}>
            {item}
          </Link>
        ))}
        <Link href={filterHref({ src: source === 'foreign' ? 'all' : 'foreign' })} aria-current={source === 'foreign'}>
          أجنبي
        </Link>
        <Link href={filterHref({ sort: sort === 'new' ? 'score' : 'new' })} aria-current={sort === 'new'}>
          بالأحدث
        </Link>
      </div>

      {scored.length === 0 ? (
        <p className="empty">مفيش طلبات مطابقة. <Link href="/add" className="aside-link">أضف طلب</Link></p>
      ) : (
        <ul className="jobs">
          {lead ? <JobRow job={lead.job} score={lead.score} lead /> : null}
          {rest.map(({ job, score }) => (
            <JobRow key={job.id} job={job} score={score} />
          ))}
        </ul>
      )}
    </main>
  );
}
