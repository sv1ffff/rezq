import { NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getJobBySlug } from '@/lib/queries';
import { generateProposal, type Variant } from '@/lib/proposal';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

const ALLOWED: Variant[] = ['direct', 'detailed', 'question'];

export async function POST(request: Request, { params }: { params: { slug: string } }) {
  try {
    const payload = (await request.json().catch(() => ({}))) as { variant?: string };
    const variant = (ALLOWED as string[]).includes(payload.variant ?? '')
      ? (payload.variant as Variant)
      : 'direct';

    const job = await getJobBySlug(params.slug);
    if (!job) return NextResponse.json({ error: 'الطلب مش موجود' }, { status: 404 });

    const body = generateProposal(job, variant);

    // The text is generated in the request, so a storage hiccup must not hide it.
    let saved = false;
    try {
      const db = getDB();
      await db
        .prepare('INSERT INTO proposals (job_id, variant, body, edited, created_at) VALUES (?, ?, ?, 0, ?)')
        .bind(job.id, variant, body, new Date().toISOString())
        .run();
      saved = true;
    } catch {
      saved = false;
    }

    return NextResponse.json({ variant, body, saved });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
