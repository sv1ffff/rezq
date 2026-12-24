import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { fetchRemotive } from '@/lib/sources/remotive';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export async function POST() {
  const db = getDB();
  const now = new Date().toISOString();
  try {
    const jobs = await fetchRemotive(14);
    let inserted = 0;

    for (const job of jobs) {
      const existing = await db
        .prepare('SELECT id FROM jobs WHERE source = ? AND source_url = ?')
        .bind('remotive', job.url)
        .first<{ id: number }>();
      if (existing) continue;

      const slug = `remote-${job.external_id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 24) || Date.now().toString(36)}`;
      await db
        .prepare(
          `INSERT INTO jobs (slug, title, client, client_kind, category, summary, body, budget_min, budget_max, currency, duration_days, posted_at, location, source, source_label, source_url, tech_json, required_json, status, created_at)
           VALUES (?, ?, ?, 'شركة بره مصر', ?, ?, ?, ?, ?, 'USD', NULL, ?, ?, 'remotive', 'Remotive', ?, ?, ?, 'open', ?)`,
        )
        .bind(
          slug,
          job.title,
          job.company,
          job.category,
          job.summary,
          job.body,
          job.salary_min,
          job.salary_max,
          job.published_at,
          job.location,
          job.url,
          JSON.stringify(job.tech),
          JSON.stringify(job.required),
          now,
        )
        .run();
      inserted += 1;
    }

    await db
      .prepare('INSERT INTO sync_runs (source, ran_at, fetched, inserted, note) VALUES (?, ?, ?, ?, ?)')
      .bind('remotive', now, jobs.length, inserted, 'public API with attribution')
      .run();

    return NextResponse.json({ fetched: jobs.length, inserted, source: 'remotive' });
  } catch (error) {
    await db
      .prepare('INSERT INTO sync_runs (source, ran_at, fetched, inserted, note) VALUES (?, ?, 0, 0, ?)')
      .bind('remotive', now, (error as Error).message.slice(0, 180))
      .run()
      .catch(() => undefined);
    return NextResponse.json({ error: (error as Error).message }, { status: 502 });
  }
}
