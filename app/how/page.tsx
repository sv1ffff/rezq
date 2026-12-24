import Link from 'next/link';
import JournalMotion from '@/components/JournalMotion';
import { SEED_SKILLS } from '@/lib/skills';
import { DAY_RATE, baselineDays } from '@/lib/score';
import { toArabicDigits } from '@/lib/format';

export const runtime = 'edge';

export const metadata = {
  title: 'إزاي الدرجة بتتحسب',
  description: 'معادلة درجة التوافق في رِزق: ٧٥٪ مهارات و١٥٪ ميزانية و١٠٪ مدة، بكل الأرقام من ملف مهاراتك.',
};

export default function HowPage() {
  return (
    <main className="article">
      <JournalMotion />
      <div className="crumb">
        <Link href="/journal">جرنال النهاردة</Link> / إزاي الدرجة بتتحسب
      </div>
      <div className="prose">
        <h1>إزاي درجة التوافق بتتحسب</h1>
        <p>
          مفيش رقم بيطلع من الهوا. الدرجة بتتحسب من ملف مهاراتك اللي مخزّن في قاعدة البيانات،
          ومن أرقام الطلب نفسه: الميزانية والمدة والتصنيف. نفس الطلب بيدّي نفس الدرجة كل مرة،
          وكل جزء من الحساب ظاهر في صفحة الطلب.
        </p>

        <div className="formula">
          الدرجة = (٧٥٪ × تغطية المهارات) + (١٥٪ × ملاءمة الميزانية) + (١٠٪ × ملاءمة المدة)
        </div>

        <h2>تغطية المهارات</h2>
        <p>
          كل مهارة في ملفك لها مستوى من ١٠. المهارة اللي مستواها ٨ أو أكتر بتتحسب تغطية كاملة،
          وأقل من كده بتتحسب بنسبة المستوى. كل مهارة مطلوبة في الطلب لها وزن أهمية: ٣ يعني أساسية
          و٢ يعني مهمة. المتوسط المرجّح هو اللي بيدخل المعادلة.
        </p>

        <h2>ملاءمة الميزانية</h2>
        <p>
          بنضرب عدد أيام الشغل في {toArabicDigits(DAY_RATE)} جنيه لليوم، وبعدين نقارن الميزانية
          بالرقم ده. لو الميزانية أكتر من القيمة العادلة، الجزء ده بياخد الدرجة الكاملة.
        </p>

        <h2>ملاءمة المدة</h2>
        <p>
          كل تصنيف له مدة أساسية في الشغل العادي: المتجر {toArabicDigits(baselineDays('متجر'))} يوم،
          اللاندينج {toArabicDigits(baselineDays('لاندينج'))} أيام، الداشبورد{' '}
          {toArabicDigits(baselineDays('داشبورد'))} يوم. لو المدة المطلوبة أقصر من الأساسية،
          الجزء ده بينزل.
        </p>

        <h2>ملف المهارات الحالي</h2>
        <ul>
          {SEED_SKILLS.slice()
            .sort((a, b) => b.weight - a.weight)
            .map((skill) => (
              <li key={skill.slug}>
                {skill.name_ar} — {toArabicDigits(skill.weight)}/١٠
              </li>
            ))}
        </ul>

        <h2>المصادر</h2>
        <p>
          الطلبات بتيجي من مسارين: لصق يدوي من صفحة «أضف طلب»، وسحب من واجهات عامة مسموحة زي
          Remotive اللي بتنشر API للاستخدام مع ذكر المصدر. مفيش سحب آلي من خمسات أو مستقل أو أي
          موقع بيمنع ده في robots.txt أو شروطه، ومفيش تخمين لأرقام مش موجودة في الطلب.
        </p>

        <h2>البيانات</h2>
        <p>
          كل حاجة متخزنة في Cloudflare D1: الطلبات، ملف المهارات، العروض المحفوظة، والتقديمات.
          مفيش حساب ومفيش تسجيل دخول، والموقع مش بيبعت أي عرض لوحده — العرض بيتنسخ وانت اللي بتبعته.
        </p>
      </div>
    </main>
  );
}
