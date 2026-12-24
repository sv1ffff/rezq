import Link from 'next/link';
import AddJobForm from '@/components/AddJobForm';
import JournalMotion from '@/components/JournalMotion';
import { SEED_SKILLS } from '@/lib/skills';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'أضف طلب',
  description: 'الصق لينك طلب أو نصه، والموقع يستخرج التفاصيل ويحسب التوافق ويجهز العرض.',
};

export default function AddPage() {
  const skills = SEED_SKILLS.map((skill) => ({ slug: skill.slug, name: skill.name_ar }));
  return (
    <main className="article">
      <JournalMotion />
      <div className="crumb">
        <Link href="/journal">جرنال النهاردة</Link> / أضف طلب
      </div>
      <header className="article__head">
        <h1 className="article__title">أضف طلب للجرنال</h1>
        <p className="lede" style={{ paddingBottom: 0 }}>
          الصق لينك الطلب أو نصه زي ما هو، والموقع يستخرج العنوان والميزانية والمدة والمهارات،
          وتحسب الدرجة على طول. مفيش سحب تلقائي من مواقع بتمنع ده في شروطها.
        </p>
      </header>
      <AddJobForm skills={skills} />
    </main>
  );
}
