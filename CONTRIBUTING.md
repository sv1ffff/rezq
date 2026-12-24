# Contributing

رِزق جرنال شخصي لسيف فكري، بس أي إصلاح أو فكرة مرحّب بيها.

## قبل ما تبدأ

1. افتح issue قصيرة تشرح المشكلة أو الفكرة.
2. اعمل fork وبرانش باسم واضح.
3. شغّل المشروع محليًا بالأوامر اللي تحت.

## التشغيل محليًا

```bash
npm install
npx wrangler d1 create rezq          # مرة واحدة
npx wrangler d1 execute rezq --local --file=db/schema.sql
npx wrangler d1 execute rezq --local --file=db/seed.sql
npm run dev
```

`npm run dev` بيشتغل من غير D1 binding، فالصفحات اللي بتقرأ من قاعدة البيانات محتاجة
`npm run preview` بعد `npm run pages:build`.

## قواعد الكود

- TypeScript صارم، ومفيش مكتبة UI جاهزة — الستايل في `app/globals.css`.
- النصوص كلها عربي مصري، والعروض المولّدة بدون أي علامات ترقيم.
- أي تغيير في معادلة الدرجة لازم يتحدّث في `lib/score.ts` و`/how` مع بعض.
- أي مصدر بيانات جديد لازم يكون API أو RSS عام مسموح. ممنوع scraping لموقع بيمنع ده.

## Pull request

- وصف قصير للتغيير وأثره على المستخدم.
- سكرين شوت قبل وبعد لو التغيير بصري.
- تأكد إن `npm run build` بيمشي من غير أخطاء.
