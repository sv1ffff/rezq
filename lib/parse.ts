import type { RequiredSkill } from './types';

export type ParsedBrief = {
  title: string;
  category: string;
  budget_min: number | null;
  budget_max: number | null;
  duration_days: number | null;
  tech: string[];
  required: RequiredSkill[];
  source_url: string | null;
};

const SKILL_PATTERNS: { slug: string; pattern: RegExp; label: string }[] = [
  { slug: 'next', pattern: /next(\.js)?|نيكست/i, label: 'Next.js' },
  { slug: 'react', pattern: /react|رياكت/i, label: 'React' },
  { slug: 'typescript', pattern: /typescript|تايب ?سكريبت/i, label: 'TypeScript' },
  { slug: 'javascript', pattern: /javascript|جافا ?سكريبت/i, label: 'JavaScript' },
  { slug: 'tailwind', pattern: /tailwind|تيلويند/i, label: 'Tailwind' },
  { slug: 'node', pattern: /node(\.js)?|نود/i, label: 'Node.js' },
  { slug: 'nestjs', pattern: /nestjs/i, label: 'NestJS' },
  { slug: 'postgres', pattern: /postgres|postgresql|بوستجريس/i, label: 'PostgreSQL' },
  { slug: 'mysql', pattern: /mysql|ماي ?اسكيول/i, label: 'MySQL' },
  { slug: 'redis', pattern: /redis|ريديس/i, label: 'Redis' },
  { slug: 'docker', pattern: /docker|دوكر/i, label: 'Docker' },
  { slug: 'cloudflare', pattern: /cloudflare|workers|كلاودفلير/i, label: 'Cloudflare' },
  { slug: 'd1', pattern: /\bd1\b/i, label: 'Cloudflare D1' },
  { slug: 'firebase', pattern: /firebase|فايربيز/i, label: 'Firebase' },
  { slug: 'api', pattern: /\bapi\b|واجهة برمجية/i, label: 'REST APIs' },
  { slug: 'ui', pattern: /figma|فيجما|تصميم|ui\/ux|ux/i, label: 'تصميم واجهات' },
  { slug: 'gsap', pattern: /gsap|أنيميشن|animation/i, label: 'GSAP' },
  { slug: 'three', pattern: /three(\.js)?|3d|ثري/i, label: 'Three.js' },
  { slug: 'rtl', pattern: /rtl|عربي|arabic/i, label: 'عربي RTL' },
  { slug: 'seo', pattern: /seo|سيو|محركات البحث/i, label: 'SEO' },
  { slug: 'perf', pattern: /سرعة|performance|pagespeed|core web vitals|أداء/i, label: 'تحسين الأداء' },
  { slug: 'security', pattern: /اختراق|أمان|حماية|security|malware|هاك/i, label: 'أمان المواقع' },
  { slug: 'python', pattern: /python|بايثون/i, label: 'Python' },
  { slug: 'php', pattern: /\bphp\b|بي اتش بي/i, label: 'PHP' },
  { slug: 'wordpress', pattern: /wordpress|ووردبريس|وورد ?بريس/i, label: 'ووردبريس' },
  { slug: 'woocommerce', pattern: /woocommerce|ووكومرس/i, label: 'ووكومرس' },
  { slug: 'shopify', pattern: /shopify|شوبيفاي|liquid/i, label: 'شوبيفاي' },
  { slug: 'laravel', pattern: /laravel|لارافيل/i, label: 'Laravel' },
  { slug: 'reactnative', pattern: /react native|رياكت نيتف/i, label: 'React Native' },
  { slug: 'flutter', pattern: /flutter|فلاتر/i, label: 'Flutter' },
];

const CATEGORY_RULES: { category: string; pattern: RegExp }[] = [
  { category: 'إصلاح', pattern: /اختراق|إصلاح|اصلاح|مشكلة|خطأ|هاك|malware|fix/i },
  { category: 'تحسين', pattern: /سرعة|أداء|اداء|performance|pagespeed|core web|seo/i },
  { category: 'نقل', pattern: /نقل|ترحيل|migrat/i },
  { category: 'متجر', pattern: /متجر|شوبيفاي|shopify|ووكومرس|woocommerce|ecommerce|سلة|زد/i },
  { category: 'داشبورد', pattern: /داشبورد|لوحة تحكم|dashboard|admin|مخزون|فواتير/i },
  { category: 'لاندينج', pattern: /لاندينج|هبوط|landing|صفحة واحدة/i },
  { category: 'بورتفوليو', pattern: /بورتفوليو|portfolio|معرض صور/i },
  { category: 'بوت', pattern: /بوت|\bbot\b|أتمتة|اتمتة|automation/i },
];

function parseNumber(raw: string): number {
  const clean = raw.replace(/[٬,\s]/g, '');
  const arabic = clean.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  return Number(arabic);
}

export function parseBrief(text: string, url?: string | null): ParsedBrief {
  const clean = text.replace(/\r/g, '').trim();
  const lines = clean.split('\n').map((line) => line.trim()).filter(Boolean);

  let title = lines[0] ?? 'طلب بدون عنوان';
  if (title.length > 110) title = `${title.slice(0, 107)}…`;
  title = title.replace(/^(مطلوب|وظيفة|طلب)\s*[:\-–]\s*/, '');

  let category = 'ويب';
  for (const rule of CATEGORY_RULES) {
    if (rule.pattern.test(clean)) {
      category = rule.category;
      break;
    }
  }

  const budgetMatches = [...clean.matchAll(/([٠-٩0-9][٠-٩0-9٬,\s]{1,9})\s*(جنيه|ج\.م|EGP|ريال|SAR|درهم|AED|\$|دولار)/gi)];
  const values = budgetMatches.map((m) => parseNumber(m[1])).filter((n) => Number.isFinite(n) && n >= 100);
  const budget_min = values.length ? Math.min(...values) : null;
  const budget_max = values.length ? Math.max(...values) : null;

  let duration_days: number | null = null;
  const dayMatch = clean.match(/([٠-٩0-9]{1,3})\s*(يوم|أيام|ايام|day)/i);
  const weekMatch = clean.match(/([٠-٩0-9]{1,2})\s*(أسبوع|اسبوع|أسابيع|weeks?)/i);
  const monthMatch = clean.match(/([٠-٩0-9]{1,2})\s*(شهر|أشهر|months?)/i);
  if (dayMatch) duration_days = parseNumber(dayMatch[1]);
  else if (weekMatch) duration_days = parseNumber(weekMatch[1]) * 7;
  else if (monthMatch) duration_days = parseNumber(monthMatch[1]) * 30;
  else if (/أسبوعين|اسبوعين|two weeks/i.test(clean)) duration_days = 14;
  else if (/شهرين|two months/i.test(clean)) duration_days = 60;

  const tech: string[] = [];
  const required: RequiredSkill[] = [];
  for (const skill of SKILL_PATTERNS) {
    if (skill.pattern.test(clean)) {
      tech.push(skill.label);
      required.push({ slug: skill.slug, importance: required.length === 0 ? 3 : 2 });
    }
  }
  if (required.length === 0) {
    required.push({ slug: 'next', importance: 2 }, { slug: 'react', importance: 2 });
    tech.push('Next.js', 'React');
  }

  const urlMatch = clean.match(/https?:\/\/[^\s]+/) ?? null;
  return {
    title,
    category,
    budget_min,
    budget_max,
    duration_days,
    tech: [...new Set(tech)].slice(0, 5),
    required: required.slice(0, 6),
    source_url: url ?? urlMatch?.[0] ?? null,
  };
}
