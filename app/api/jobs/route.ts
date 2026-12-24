import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { listJobs } from '@/lib/queries';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const jobs = await listJobs({ limit: 60 });
    return NextResponse.json({ jobs });
  } catch (error) {
    const message = (error as Error).message ?? '';
    const storageDown = /D1|SQLITE|no such table|quota/i.test(message);
    return NextResponse.json(
      {
        error: storageDown
          ? 'قاعدة البيانات متوقفة مؤقتًا — الطلب مش اتحفظ، جرّب تاني بعد شوية'
          : message,
      },
      { status: storageDown ? 503 : 500 },
    );
  }
}

function slugify(title: string): string {
  const base = title
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .slice(0, 60);
  const suffix = Date.now().toString(36).slice(-4);
  return base ? `${base}-${suffix}` : `job-${suffix}`;
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Record<string, unknown>;
    const title = String(payload.title ?? '').trim();
    const summary = String(payload.summary ?? '').trim();
    const body = String(payload.body ?? '').trim();
    if (!title || !body) {
      return NextResponse.json({ error: 'العنوان والنص مطلوبين' }, { status: 400 });
    }

    const db = getDB();
    const now = new Date().toISOString();
    const slug = slugify(title);
    const tech = Array.isArray(payload.tech) ? payload.tech.slice(0, 6) : [];
    const required = Array.isArray(payload.required) ? payload.required.slice(0, 8) : [];

    await db
      .prepare(
        `INSERT INTO jobs (slug, title, client, client_kind, category, summary, body, budget_min, budget_max, currency, duration_days, posted_at, location, source, source_label, source_url, tech_json, required_json, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'EGP', ?, ?, ?, 'manual', ?, ?, ?, ?, 'open', ?)`,
      )
      .bind(
        slug,
        title,
        payload.client ? String(payload.client) : null,
        payload.client_kind ? String(payload.client_kind) : null,
        String(payload.category ?? 'ويب'),
        summary || body.slice(0, 180),
        body,
        payload.budget_min ? Number(payload.budget_min) : null,
        payload.budget_max ? Number(payload.budget_max) : null,
        payload.duration_days ? Number(payload.duration_days) : null,
        now,
        payload.location ? String(payload.location) : 'عن بعد',
        'مضاف يدوي',
        payload.source_url ? String(payload.source_url) : null,
        JSON.stringify(tech),
        JSON.stringify(required),
        now,
      )
      .run();

    return NextResponse.json({ slug }, { status: 201 });
  } catch (error) {
    const message = (error as Error).message ?? '';
    const storageDown = /D1|SQLITE|no such table|quota/i.test(message);
    return NextResponse.json(
      {
        error: storageDown
          ? 'قاعدة البيانات متوقفة مؤقتًا — الطلب مش اتحفظ، جرّب تاني بعد شوية'
          : message,
      },
      { status: storageDown ? 503 : 500 },
    );
  }
}
