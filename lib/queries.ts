import { getDB } from './db';
import type { Application, Job, Proposal, Skill } from './types';
import snapshot from '@/data/snapshot.json';
import { cached } from './edge-cache';

type RawRow = Record<string, unknown>;

type SnapshotShape = {
  skills: Skill[];
  jobs: Job[];
  proposals: Proposal[];
  applications: Application[];
};

const SNAP = snapshot as unknown as SnapshotShape;

const snapSkills = (): Record<string, Skill> => {
  const map: Record<string, Skill> = {};
  for (const skill of SNAP.skills) map[skill.slug] = skill;
  return map;
};

/**
 * D1 is the system of record. When the binding is missing or the account is over
 * its daily D1 quota the journal still has to render, so every read falls back to
 * the snapshot committed in data/snapshot.json (same shape as the tables).
 */
async function withFallback<T>(run: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await run();
  } catch {
    return fallback();
  }
}

let modeCache: { mode: 'live' | 'snapshot'; at: number } | null = null;

export async function getDataMode(): Promise<'live' | 'snapshot'> {
  const now = Date.now();
  if (modeCache && now - modeCache.at < 60000) return modeCache.mode;
  let mode: 'live' | 'snapshot' = 'snapshot';
  try {
    const db = getDB();
    await db.prepare('SELECT 1 AS ok').first();
    mode = 'live';
  } catch {
    mode = 'snapshot';
  }
  modeCache = { mode, at: now };
  return mode;
}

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
  return cached('skills:v1', 600, () => withFallback(async () => {
    const db = getDB();
    const result = await db.prepare('SELECT slug, name_ar, name_en, weight, kind FROM skills').all<RawRow>();
    if (!result.results.length) throw new Error('empty skills');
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
  }, snapSkills));
}

export type JobFilters = {
  category?: string;
  source?: string;
  status?: string;
  limit?: number;
};

function filterSnapshot(filters: JobFilters): Job[] {
  let jobs = [...SNAP.jobs];
  if (filters.category && filters.category !== 'الكل') {
    jobs = jobs.filter((job) => job.category === filters.category);
  }
  if (filters.source === 'manual') jobs = jobs.filter((job) => job.source === 'manual');
  else if (filters.source === 'foreign') jobs = jobs.filter((job) => job.source === 'remotive');
  else if (filters.source === 'seed') jobs = jobs.filter((job) => job.source === 'seed');
  if (filters.status) jobs = jobs.filter((job) => job.status === filters.status);
  return jobs
    .sort((a, b) => +new Date(b.posted_at) - +new Date(a.posted_at))
    .slice(0, filters.limit ?? 60);
}

export async function listJobs(filters: JobFilters = {}): Promise<Job[]> {
  const cacheKey = `jobs:v1:${filters.category ?? ''}:${filters.source ?? ''}:${filters.status ?? ''}:${filters.limit ?? 60}`;
  return cached(cacheKey, 90, () => withFallback(async () => {
    const db = getDB();
    const where: string[] = [];
    const values: unknown[] = [];

    if (filters.category && filters.category !== 'الكل') {
      where.push('category = ?');
      values.push(filters.category);
    }
    if (filters.source === 'manual') where.push("source = 'manual'");
    else if (filters.source === 'foreign') where.push("source = 'remotive'");
    else if (filters.source === 'seed') where.push("source = 'seed'");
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
    if (!result.results.length) throw new Error('empty jobs');
    return result.results.map(rowToJob);
  }, () => filterSnapshot(filters)));
}

export async function getJobBySlug(slug: string): Promise<Job | null> {
  return cached(`job:v1:${slug}`, 120, () => withFallback(async () => {
    const db = getDB();
    const row = await db.prepare('SELECT * FROM jobs WHERE slug = ?').bind(slug).first<RawRow>();
    if (!row) throw new Error('not found in D1');
    return rowToJob(row);
  }, () => SNAP.jobs.find((job) => job.slug === slug) ?? null));
}

export async function listProposals(jobId: number): Promise<Proposal[]> {
  return withFallback(async () => {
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
  }, () => SNAP.proposals.filter((proposal) => proposal.job_id === jobId));
}

export async function getApplication(jobId: number): Promise<Application | null> {
  return withFallback(async () => {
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
  }, () => SNAP.applications.find((app) => app.job_id === jobId) ?? null);
}

export async function countApplied(): Promise<number> {
  return withFallback(async () => {
    const db = getDB();
    const row = await db.prepare('SELECT COUNT(*) AS n FROM applications').first<{ n: number }>();
    if (!row) throw new Error('no row');
    return Number(row.n ?? 0);
  }, () => SNAP.applications.length);
}
