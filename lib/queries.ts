import { getDB } from './db';
import type { Application, Job, Proposal, Skill } from './types';

type RawRow = Record<string, unknown>;

function parseJson<T>(value: unknown, fallback: T): T {
  if (typeof value !== 'string') return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function rowToJob(row: RawRow): Job {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    client: (row.client as string) ?? null,
    client_kind: (row.client_kind as string) ?? null,
    category: String(row.category),
    summary: String(row.summary),
    body: String(row.body),
    budget_min: row.budget_min === null ? null : Number(row.budget_min),
    budget_max: row.budget_max === null ? null : Number(row.budget_max),
    currency: String(row.currency ?? 'EGP'),
    duration_days: row.duration_days === null ? null : Number(row.duration_days),
    posted_at: String(row.posted_at),
    location: (row.location as string) ?? null,
    source: String(row.source ?? 'manual'),
    source_label: (row.source_label as string) ?? null,
    source_url: (row.source_url as string) ?? null,
    tech: parseJson<string[]>(row.tech_json, []),
    required: parseJson<Job['required']>(row.required_json, []),
    status: (row.status as Job['status']) ?? 'open',
    created_at: String(row.created_at),
  };
}

export async function listSkills(): Promise<Record<string, Skill>> {
  const db = getDB();
  const result = await db.prepare('SELECT slug, name_ar, name_en, weight, kind FROM skills').all<RawRow>();
  const map: Record<string, Skill> = {};
  for (const row of result.results) {
    map[String(row.slug)] = {
      slug: String(row.slug),
      name_ar: String(row.name_ar),
      name_en: String(row.name_en),
      weight: Number(row.weight),
      kind: String(row.kind),
    };
  }
  return map;
}

export type JobFilters = {
  category?: string;
  source?: string;
  status?: string;
  limit?: number;
};

export async function listJobs(filters: JobFilters = {}): Promise<Job[]> {
  const db = getDB();
  const where: string[] = [];
  const values: unknown[] = [];

  if (filters.category && filters.category !== 'الكل') {
    where.push('category = ?');
    values.push(filters.category);
  }
  if (filters.source === 'manual') {
    where.push("source = 'manual'");
  } else if (filters.source === 'foreign') {
    where.push("source = 'remotive'");
  } else if (filters.source === 'seed') {
    where.push("source = 'seed'");
  }
  if (filters.status) {
    where.push('status = ?');
    values.push(filters.status);
  }

  const sql =
    'SELECT * FROM jobs' +
    (where.length ? ` WHERE ${where.join(' AND ')}` : '') +
    ' ORDER BY posted_at DESC LIMIT ?';
  values.push(filters.limit ?? 60);

  const result = await db
    .prepare(sql)
    .bind(...values)
    .all<RawRow>();
  return result.results.map(rowToJob);
}

export async function getJobBySlug(slug: string): Promise<Job | null> {
  const db = getDB();
  const row = await db.prepare('SELECT * FROM jobs WHERE slug = ?').bind(slug).first<RawRow>();
  return row ? rowToJob(row) : null;
}

export async function getJobById(id: number): Promise<Job | null> {
  const db = getDB();
  const row = await db.prepare('SELECT * FROM jobs WHERE id = ?').bind(id).first<RawRow>();
  return row ? rowToJob(row) : null;
}

export async function listProposals(jobId: number): Promise<Proposal[]> {
  const db = getDB();
  const result = await db
    .prepare('SELECT * FROM proposals WHERE job_id = ? ORDER BY id DESC')
    .bind(jobId)
    .all<RawRow>();
  return result.results.map((row) => ({
    id: Number(row.id),
    job_id: Number(row.job_id),
    variant: String(row.variant),
    body: String(row.body),
    edited: Number(row.edited ?? 0),
    created_at: String(row.created_at),
  }));
}

export async function getApplication(jobId: number): Promise<Application | null> {
  const db = getDB();
  const row = await db
    .prepare('SELECT * FROM applications WHERE job_id = ? ORDER BY id DESC LIMIT 1')
    .bind(jobId)
    .first<RawRow>();
  if (!row) return null;
  return {
    id: Number(row.id),
    job_id: Number(row.job_id),
    proposal_id: row.proposal_id === null ? null : Number(row.proposal_id),
    applied_at: String(row.applied_at),
    channel: (row.channel as string) ?? null,
    note: (row.note as string) ?? null,
  };
}

export async function countApplied(): Promise<number> {
  const db = getDB();
  const row = await db.prepare('SELECT COUNT(*) AS n FROM applications').first<{ n: number }>();
  return Number(row?.n ?? 0);
}
