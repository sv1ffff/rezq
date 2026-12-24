import { writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const skills = JSON.parse(readFileSync(join(root, 'data/skills.json'), 'utf8'));

const now = Date.now();
const at = (minutesAgo) => new Date(now - minutesAgo * 60000).toISOString();

const jobs = [
  {
    slug: 'woocommerce-abaya-store',
    title: 'متجر ووكومرس لبراند عبايات في دمياط',
    client: 'براند رِواق',
    client_kind: 'براند محلي',
    category: 'متجر',
    summary:
      'براند عبايات محلي عايز متجر إلكتروني كامل على ووردبريس ووكومرس، فيه مقاسات وألوان ودفع عند الاستلام وفيزا، ونسخة إنجليزي للتصدير.',
    body:
      'عندنا ٣٢ موديل عبايات وصورها جاهزة بس محتاجين تنظيم. المطلوب متجر على ووردبريس ووكومرس فيه صفحة منتج بمقاسات وألوان، سلة وصفحة دفع، ودفع عند الاستلام وفيزا. محتاجين كمان ربط مع شركة شحن ونسخة إنجليزي للعملاء بره مصر. الشغل هيتم على استضافة موجودة عندنا وووردبريس متثبت بالفعل.',
    budget_min: 5500,
    budget_max: 7000,
    duration_days: 14,
    offsetMin: 38,
    location: 'دمياط · عن بعد',
    tech: ['ووردبريس', 'ووكومرس', 'PHP', 'دفع إلكتروني'],
    required: [
      { slug: 'wordpress', importance: 3 },
      { slug: 'woocommerce', importance: 3 },
      { slug: 'php', importance: 2 },
      { slug: 'seo', importance: 1 },
    ],
  },
  {
    slug: 'dental-clinic-landing',
    title: 'لاندينج لعيادة أسنان في المنصورة',
    client: 'عيادة د. مروة سليم',
    client_kind: 'عيادة',
    category: 'لاندينج',
    summary:
      'عيادة أسنان محتاجة صفحة واحدة بتعرض الخدمات والأسعار وزرار حجز على واتساب، وصور العيادة جاهزة.',
    body:
      'الصفحة لازم تفتح بسرعة على الموبايل لأن كل الحجوزات بتيجي من فيسبوك. محتاجين أقسام للخدمات والأسعار وآراء المرضى وخريطة الوصول. زرار الحجز يفتح واتساب برسالة جاهزة. الصور جاهزة بس محتاجة ضغط وتنسيق.',
    budget_min: 2000,
    budget_max: 2500,
    duration_days: 5,
    offsetMin: 95,
    location: 'المنصورة · عن بعد',
    tech: ['Next.js', 'Tailwind', 'حجز واتساب'],
    required: [
      { slug: 'next', importance: 3 },
      { slug: 'react', importance: 3 },
      { slug: 'tailwind', importance: 2 },
      { slug: 'seo', importance: 2 },
    ],
  },
  {
    slug: 'wordpress-malware-cleanup',
    title: 'إصلاح موقع ووردبريس مخترق وسد الثغرة',
    client: 'متجر أونلاين',
    client_kind: 'متجر',
    category: 'إصلاح',
    summary:
      'موقع ووردبريس بيحوّل الزوار لصفحات غريبة، والاستضافة قالت فيه ملفات مصابة. محتاجين تنظيف كامل وتقرير باللي حصل.',
    body:
      'المشكلة بدأت الأسبوع اللي فات والزوار بيشتكوا إن الموقع بيفتح صفحات تانية. الاستضافة أوقفت الموقع مؤقتًا لحد ما ننضفه. محتاجين نسخة احتياطية كاملة الأول وبعدها فحص الملفات والقاعدة وشيل الأكواد الخبيثة. في الآخر عايزين تقرير مكتوب بنقطة الدخول واللي اتعمل وتوصيات الحماية.',
    budget_min: 1500,
    budget_max: 2200,
    duration_days: 3,
    offsetMin: 170,
    location: 'عن بعد',
    tech: ['ووردبريس', 'PHP', 'أمان'],
    required: [
      { slug: 'wordpress', importance: 3 },
      { slug: 'php', importance: 3 },
      { slug: 'security', importance: 2 },
    ],
  },
  {
    slug: 'shopify-skincare-store',
    title: 'متجر شوبيفاي لمنتجات عناية بالبشرة',
    client: 'GLOW Lab',
    client_kind: 'براند جديد',
    category: 'متجر',
    summary:
      'براند عناية بالبشرة بادئ من الصفر عايز ثيم شوبيفاي مخصص على ديزاين موجود، مع صفحات المنتج والسلة والدفع.',
    body:
      'عندنا ديزاين جاهز على فيجما لـ ٧ شاشات. المطلوب تحويله لثيم شوبيفاي مخصص مع تعديلات على صفحة المنتج (مكونات، طريقة الاستخدام، آراء). محتاجين تطبيق تقييمات وتطبيق شحن مصري. الشغل بالإنجليزي في الواجهة بس محتاجين نسخة عربي كمان.',
    budget_min: 8000,
    budget_max: 10000,
    duration_days: 21,
    offsetMin: 240,
    location: 'القاهرة · عن بعد',
    tech: ['شوبيفاي', 'Liquid', 'تصميم'],
    required: [
      { slug: 'shopify', importance: 3 },
      { slug: 'ui', importance: 2 },
      { slug: 'seo', importance: 2 },
      { slug: 'javascript', importance: 2 },
    ],
  },
  {
    slug: 'shipping-dashboard-next',
    title: 'داشبورد Next.js لشركة شحن',
    client: 'شركة النيل للشحن',
    client_kind: 'شركة',
    category: 'داشبورد',
    summary:
      'لوحة متابعة شحنات فيها أربع شاشات وصلاحيات وتصدير إكسل، والواجهة عربي وإنجليزي مع RTL كامل.',
    body:
      'الشركة عندها ١٤ موظف وكل واحد بيشوف شحناته بس المدير بيشوف الكل. المطلوب شاشة طلبات وشاشة مندوبين وشاشة تقارير وشاشة إعدادات. التصدير لإكسل مطلوب في التقارير. البيانات حاليًا على إكسل ومحتاجين قاعدة بيانات محترمة.',
    budget_min: 11000,
    budget_max: 14000,
    duration_days: 30,
    offsetMin: 420,
    location: 'القاهرة · عن بعد',
    tech: ['Next.js', 'TypeScript', 'PostgreSQL', 'تقارير'],
    required: [
      { slug: 'next', importance: 3 },
      { slug: 'typescript', importance: 3 },
      { slug: 'react', importance: 3 },
      { slug: 'postgres', importance: 2 },
      { slug: 'api', importance: 2 },
    ],
  },
  {
    slug: 'delivery-app-landing',
    title: 'صفحة هبوط لتطبيق توصيل جديد',
    client: 'فريق تطبيق وصل',
    client_kind: 'ستارت أب',
    category: 'لاندينج',
    summary:
      'تطبيق توصيل في أول شهر عايز صفحة واحدة بتشرح الفكرة وتنزّل التطبيق، مع أنيميشن خفيف ونسخة عربي RTL.',
    body:
      'الصفحة هي أول حاجة العميل يشوفها من إعلانات السوشيال. محتاجين هيرو واضح، شرح الفكرة في تلات خطوات، صور من التطبيق، وزرار تحميل APK ولينك المتجر. الأنيميشن يكون خفيف ومش بيأثر على السرعة. العربية أساسية والإنجليزي نسخة تانية.',
    budget_min: 3000,
    budget_max: 4000,
    duration_days: 7,
    offsetMin: 560,
    location: 'عن بعد',
    tech: ['Next.js', 'GSAP', 'RTL'],
    required: [
      { slug: 'next', importance: 3 },
      { slug: 'gsap', importance: 2 },
      { slug: 'ui', importance: 2 },
      { slug: 'rtl', importance: 2 },
    ],
  },
  {
    slug: 'nextjs-speed-audit',
    title: 'تحسين سرعة موقع Next.js تعليمي',
    client: 'منصة درس',
    client_kind: 'منصة تعليمية',
    category: 'تحسين',
    summary:
      'الموقع بياخد ٥ ثواني على الموبايل في PageSpeed. المطلوب أقل من ٢.٥ ثانية وتقرير قبل وبعد.',
    body:
      'الموقع على Next.js ومستضاف على Cloudflare. المشكلة الأساسية في الصور والفونتس والجافاسكريبت اللي بيتحمل من غير داعي. محتاجين قياس واضح قبل الشغل وبعده، وتقرير يوضح كل تحسين وأثره بالأرقام. مفيش تغيير في الشكل النهائي.',
    budget_min: 1200,
    budget_max: 1800,
    duration_days: 2,
    offsetMin: 720,
    location: 'عن بعد',
    tech: ['Next.js', 'Cloudflare', 'Core Web Vitals'],
    required: [
      { slug: 'next', importance: 3 },
      { slug: 'perf', importance: 3 },
      { slug: 'cloudflare', importance: 2 },
      { slug: 'seo', importance: 1 },
    ],
  },
  {
    slug: 'mobile-shop-inventory',
    title: 'لوحة تحكم React لمحل موبايلات',
    client: 'محل موبايلات في دمياط',
    client_kind: 'محل',
    category: 'داشبورد',
    summary:
      'محل موبايلات محتاج نظام مخزون وضمان وفواتير مطبوعة، بصلاحيات لصاحب المحل والموظف.',
    body:
      'المحل بيبيع موبايلات مستعملة وجديدة وكل جهاز له ضمان وتاريخ دخول. المطلوب شاشة مخزون بالبحث بالـ IMEI، تسجيل ضمان، وفاتورة تطلع مطبوعة. البيانات الحالية على إكسل ومحتاجة نقل. النظام يشتغل على لابتوب المحل والشاشة صغيرة.',
    budget_min: 6500,
    budget_max: 8000,
    duration_days: 18,
    offsetMin: 900,
    location: 'دمياط · عن بعد',
    tech: ['React', 'TypeScript', 'MySQL', 'Tailwind'],
    required: [
      { slug: 'react', importance: 3 },
      { slug: 'typescript', importance: 2 },
      { slug: 'mysql', importance: 2 },
      { slug: 'tailwind', importance: 2 },
    ],
  },
  {
    slug: 'firebase-to-cloudflare-migration',
    title: 'نقل موقع من Firebase لـ Cloudflare',
    client: 'استوديو تصميم',
    client_kind: 'استوديو',
    category: 'نقل',
    summary:
      'فاتورة Firebase بقت عالية والموقع صغير. المطلوب نقل البيانات والملفات لـ D1 و R2 بنفس الشغل.',
    body:
      'الموقع Next.js وفيه مستخدمين وملفات مرفوعة على Firebase Storage. عايزين نفس الوظائف على Cloudflare D1 و R2 مع نقل كل البيانات القديمة. مطلوب مقارنة الأرقام قبل وبعد وتجربة كاملة على نسخة تجريبية قبل التحويل النهائي.',
    budget_min: 4500,
    budget_max: 5500,
    duration_days: 10,
    offsetMin: 1200,
    location: 'عن بعد',
    tech: ['Cloudflare D1', 'Workers', 'Next.js', 'Firebase'],
    required: [
      { slug: 'cloudflare', importance: 3 },
      { slug: 'd1', importance: 3 },
      { slug: 'next', importance: 2 },
      { slug: 'firebase', importance: 2 },
    ],
  },
  {
    slug: 'photographer-portfolio',
    title: 'بورتفوليو لمصور فوتوغرافي في القاهرة',
    client: 'مصور فوتوغرافي',
    client_kind: 'فرد',
    category: 'بورتفوليو',
    summary:
      'مصور محتاج معرض صور سريع بألبومات وتكبير سلس وصفحة تواصل، والصور جاهزة بجودة عالية.',
    body:
      'عندي حوالي ٦٠ صورة في ٥ ألبومات (أفراح، بورتريه، منتجات). المطلوب معرض بيفتح بسرعة على الموبايل وتكبير سلس بدون تقطيع. صفحة تواصل فيها واتساب وإيميل وإنستجرام. عايز شكل هادي يبرز الصور مش يزحمها.',
    budget_min: 1000,
    budget_max: 1500,
    duration_days: 4,
    offsetMin: 1500,
    location: 'القاهرة · عن بعد',
    tech: ['Next.js', 'تصميم', 'GSAP'],
    required: [
      { slug: 'next', importance: 2 },
      { slug: 'ui', importance: 3 },
      { slug: 'gsap', importance: 2 },
    ],
  },
];

const q = (value) => {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return String(value);
  return `'${String(value).replace(/'/g, "''")}'`;
};

const lines = [];
lines.push('-- رِزق seed data — generated by scripts/gen-seed.mjs');
lines.push('DELETE FROM applications;');
lines.push('DELETE FROM proposals;');
lines.push('DELETE FROM jobs;');
lines.push('DELETE FROM skills;');
lines.push('');

for (const skill of skills) {
  lines.push(
    `INSERT INTO skills (slug, name_ar, name_en, weight, kind) VALUES (${q(skill.slug)}, ${q(skill.name_ar)}, ${q(skill.name_en)}, ${skill.weight}, ${q(skill.kind)});`,
  );
}
lines.push('');

jobs.forEach((job, index) => {
  const createdAt = at(job.offsetMin + 5);
  const status = job.slug === 'nextjs-speed-audit' ? 'applied' : 'open';
  lines.push(
    `INSERT INTO jobs (slug, title, client, client_kind, category, summary, body, budget_min, budget_max, currency, duration_days, posted_at, location, source, source_label, source_url, tech_json, required_json, status, created_at) VALUES (` +
      [
        q(job.slug),
        q(job.title),
        q(job.client),
        q(job.client_kind),
        q(job.category),
        q(job.summary),
        q(job.body),
        job.budget_min,
        job.budget_max,
        q('EGP'),
        job.duration_days,
        q(at(job.offsetMin)),
        q(job.location),
        q('seed'),
        q('ملف البداية'),
        'NULL',
        q(JSON.stringify(job.tech)),
        q(JSON.stringify(job.required)),
        q(status),
        q(createdAt),
      ].join(', ') +
      ');',
  );
});

// One job already pitched, so the journal shows a stamped row and the applied filter works.
lines.push('');
lines.push(`INSERT INTO proposals (job_id, variant, body, edited, created_at) VALUES ((SELECT id FROM jobs WHERE slug = 'nextjs-speed-audit'), 'direct', ${q(
  [
    'مساء الخير',
    'شفت طلبك عن تحسين سرعة موقع Next.js تعليمي',
    'انا سيف فكري بشتغل Next.js وCloudflare وعملت تحسين سرعة مواقع Next.js وتقليل زمن التحميل',
    'الشغل ده واضح عندي ومش محتاج وقت تأقلم',
    'اقدر اسلم في يومين والميزانية ١٨٠٠ جنيه مناسبة على الشغل ده',
    'لو تحب نبدأ ابعتلي لينك الموقع وتقرير PageSpeed الحالي وانا ارجعلك في نفس اليوم',
  ].join('\n'),
)}, 0, ${q(at(600))});`);
lines.push(`INSERT INTO applications (job_id, proposal_id, applied_at, channel, note) VALUES ((SELECT id FROM jobs WHERE slug = 'nextjs-speed-audit'), (SELECT id FROM proposals WHERE job_id = (SELECT id FROM jobs WHERE slug = 'nextjs-speed-audit') ORDER BY id DESC LIMIT 1), ${q(at(590))}, 'لينك', 'اتبعت من لينك الطلب');`);

lines.push('');
lines.push('SELECT (SELECT COUNT(*) FROM jobs) AS jobs, (SELECT COUNT(*) FROM skills) AS skills;');

writeFileSync(join(root, 'db/seed.sql'), lines.join('\n') + '\n', 'utf8');
console.log(`wrote db/seed.sql — ${jobs.length} jobs, ${skills.length} skills`);

// Snapshot for read-only fallback when D1 is unreachable or over quota.
const snapshotJobs = jobs.map((job, index) => ({
  id: index + 1,
  slug: job.slug,
  title: job.title,
  client: job.client,
  client_kind: job.client_kind,
  category: job.category,
  summary: job.summary,
  body: job.body,
  budget_min: job.budget_min,
  budget_max: job.budget_max,
  currency: 'EGP',
  duration_days: job.duration_days,
  posted_at: at(job.offsetMin),
  location: job.location,
  source: 'seed',
  source_label: 'ملف البداية',
  source_url: null,
  tech: job.tech,
  required: job.required,
  status: job.slug === 'nextjs-speed-audit' ? 'applied' : 'open',
  created_at: at(job.offsetMin + 5),
}));

const snapshot = {
  generated_at: new Date().toISOString(),
  skills,
  jobs: snapshotJobs,
  proposals: [],
  applications: [
    {
      id: 1,
      job_id: snapshotJobs.findIndex((job) => job.slug === 'nextjs-speed-audit') + 1,
      proposal_id: null,
      applied_at: at(590),
      channel: 'لينك',
      note: 'اتبعت من لينك الطلب',
    },
  ],
};
writeFileSync(join(root, 'data/snapshot.json'), JSON.stringify(snapshot, null, 2), 'utf8');
console.log('wrote data/snapshot.json —', snapshotJobs.length, 'jobs');
