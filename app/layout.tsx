import type { Metadata, Viewport } from 'next';
import './globals.css';
import { formatLongDate, issueNumber, toArabicDigits } from '@/lib/format';

export const runtime = 'edge';

export const metadata: Metadata = {
  metadataBase: new URL('https://rezq.saiff.cyou'),
  title: {
    default: 'رِزق — جرنال طلبات الفريلانس',
    template: '%s · رِزق',
  },
  description:
    'جرنال يومي بطلبات الفريلانس اللي تناسب مهاراتك، بدرجة توافق محسوبة وميزانية ومدة، ومع كل طلب عرض عربي جاهز تعدّله وتنسخه.',
  openGraph: {
    title: 'رِزق — جرنال طلبات الفريلانس',
    description: 'طلبات فريلانس كل يوم بدرجة توافق محسوبة وعرض جاهز.',
    url: 'https://rezq.saiff.cyou',
    siteName: 'رِزق',
    locale: 'ar_EG',
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#f1ead9',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const now = new Date();
  return (
    <html lang="ar" dir="rtl">
      <body>
        <header className="masthead shell">
          <div className="masthead__topline">
            <span>{formatLongDate(now)}</span>
            <span>العدد {toArabicDigits(issueNumber(now))} · يومية</span>
          </div>
          <div className="rule-double" data-rule />
          <a href="/journal" aria-label="رِزق — الصفحة الرئيسية">
            <span className="wordmark" data-wordmark>
              رِزق
            </span>
          </a>
          <div className="rule-double" data-rule />
          <p className="masthead__tagline">
            جرنال طلبات الفريلانس · كل طلب بدرجة توافق محسوبة من مهاراتك <b>وعرض عربي جاهز</b>
          </p>
        </header>
        <div className="shell">{children}</div>
        <footer className="footer shell">
          <span>
            رِزق · <a href="https://saiff.cyou">سيف فكري</a> ·{' '}
            <a href="https://github.com/sv1ffff/rezq">الكود على GitHub</a>
          </span>
          <span>الطلبات المعلّمة «ملف البداية» عيّنة إعداد — أضف طلباتك الحقيقية من صفحة «أضف طلب»</span>
        </footer>
      </body>
    </html>
  );
}
