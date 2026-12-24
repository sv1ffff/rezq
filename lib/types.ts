export type RequiredSkill = { slug: string; importance: number };

export type Job = {
  id: number;
  slug: string;
  title: string;
  client: string | null;
  client_kind: string | null;
  category: string;
  summary: string;
  body: string;
  budget_min: number | null;
  budget_max: number | null;
  currency: string;
  duration_days: number | null;
  posted_at: string;
  location: string | null;
  source: string;
  source_label: string | null;
  source_url: string | null;
  tech: string[];
  required: RequiredSkill[];
  status: 'open' | 'applied' | 'archived';
  created_at: string;
};

export type Skill = {
  slug: string;
  name_ar: string;
  name_en: string;
  weight: number;
  kind: string;
};

export type Proposal = {
  id: number;
  job_id: number;
  variant: string;
  body: string;
  edited: number;
  created_at: string;
};

export type Application = {
  id: number;
  job_id: number;
  proposal_id: number | null;
  applied_at: string;
  channel: string | null;
  note: string | null;
};

export type JobRow = Omit<Job, 'tech' | 'required'> & {
  tech_json: string;
  required_json: string;
};
