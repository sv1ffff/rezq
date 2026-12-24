import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getJobBySlug } from '@/lib/queries';
import { generateProposal, type Variant } from '@/lib/proposal';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export async function POST(request: Request, { params }: { params: { slug: string } }) {
  try {
    const job = await getJobBySlug(params.slug);
    if (!job) return NextResponse.json({ error: 'الطلب مش موجود' }, { status: 404 });

    const payload = (await request.json().catch(() => ({}))) as { body?: string; variant?: string };
    const variant = (['direct', 'detailed', 'question'] as string[]).includes(payload.variant ?? '')
      ? (payload.variant as Variant)
      : 'direct';
    const generated = generateProposal(job, variant);
    const text = (payload.body ?? '').trim() || generated;
    const edited = text !== generated ? 1 : 0;
    const now = new Date().toISOString();

    const db = getDB();
    await db
      .prepare('INSERT INTO proposals (job_id, variant, body, edited, created_at) VALUES (?, ?, ?, ?, ?)')
      .bind(job.id, variant, text, edited, now)
      .run();

    const proposalRow = await db
      .prepare('SELECT id FROM proposals WHERE job_id = ? ORDER BY id DESC LIMIT 1')
      .bind(job.id)
      .first<{ id: number }>();

    await db
      .prepare('INSERT INTO applications (job_id, proposal_id, applied_at, channel, note) VALUES (?, ?, ?, ?, ?)')
      .bind(job.id, proposalRow?.id ?? null, now, 'لينك', 'اتسجل من صفحة الطلب')
      .run();

    await db.prepare("UPDATE jobs SET status = 'applied' WHERE id = ?").bind(job.id).run();

    return NextResponse.json({ applied_at: now, proposal_id: proposalRow?.id ?? null, edited });
  } catch (error) {
    const message = (error as Error).message ?? '';
    const storageDown = /D1|SQLITE|no such table|quota/i.test(message);
    return NextResponse.json(
      {
        error: storageDown
          ? 'الحفظ في القاعدة متوقف مؤقتًا — العرض لسه شغال عندك، جرّب تسجيل التقديم بعد شوية'
          : message,
      },
      { status: storageDown ? 503 : 500 },
    );
  }
}
