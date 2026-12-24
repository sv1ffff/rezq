import { parseBrief } from '../parse';

/**
 * Remotive publishes a free, public jobs API (https://remotive.com/api/remote-jobs)
 * that allows reuse with attribution. Nothing here touches Khamsat, Mostaql or any
 * site whose robots.txt or terms forbid automated collection.
 */
export type RemoteJob = {
  external_id: string;
  title: string;
  company: string;
  location: string;
  url: string;
  published_at: string;
  summary: string;
  body: string;
  category: string;
  tech: string[];
  required: { slug: string; importance: number }[];
  salary_min: number | null;
  salary_max: number | null;
};

type RemotiveRow = {
  id?: number;
  title?: string;
  company_name?: string;
  candidate_required_location?: string;
  url?: string;
  publication_date?: string;
  description?: string;
  salary?: string;
  tags?: string[];
  category?: string;
};

const stripHtml = (html: string) =>
  html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

const firstSentences = (text: string, count = 3) => {
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  return sentences.slice(0, count).join(' ').slice(0, 420);
};

const parseSalary = (salary?: string) => {
  if (!salary) return { min: null, max: null };
  const numbers = [...salary.matchAll(/([0-9][0-9,\.]{2,})/g)]
    .map((m) => Number(m[1].replace(/[,\.]/g, '')))
    .filter((n) => Number.isFinite(n) && n > 500);
  if (!numbers.length) return { min: null, max: null };
  return { min: Math.min(...numbers), max: Math.max(...numbers) };
};

export async function fetchRemotive(limit = 14): Promise<RemoteJob[]> {
  const response = await fetch(
    `https://remotive.com/api/remote-jobs?category=software-dev&limit=${limit}`,
    {
      headers: {
        'User-Agent': 'rezq.saiff.cyou journal (+https://rezq.saiff.cyou)',
        Accept: 'application/json',
      },
      cache: 'no-store',
    },
  );
  if (!response.ok) throw new Error(`Remotive API returned ${response.status}`);

  const payload = (await response.json()) as { jobs?: RemotiveRow[] };
  const rows = payload.jobs ?? [];

  return rows.map((row) => {
    const plain = stripHtml(row.description ?? '');
    const parsed = parseBrief(`${row.title ?? ''}\n${plain}`, row.url ?? null);
    const salary = parseSalary(row.salary);
    return {
      external_id: String(row.id ?? row.url ?? row.title ?? ''),
      title: (row.title ?? 'Remote developer job').slice(0, 160),
      company: row.company_name ?? 'Remote company',
      location: row.candidate_required_location ?? 'Remote',
      url: row.url ?? 'https://remotive.com',
      published_at: row.publication_date ?? new Date().toISOString(),
      summary: firstSentences(plain) || (row.title ?? ''),
      body: plain.slice(0, 1800),
      category: parsed.category,
      tech: [...new Set([...(row.tags ?? []).slice(0, 3), ...parsed.tech])].slice(0, 5),
      required: parsed.required,
      salary_min: salary.min,
      salary_max: salary.max,
    };
  });
}
