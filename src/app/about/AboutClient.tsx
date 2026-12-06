'use client';

import InfoPageLayout from '@/components/InfoPageLayout';
import type { Language } from '@/lib/types';
import { Icon } from '@/components/ui';

const socialLinks = [
  {
    labelEn: 'Portfolio',
    labelAr: 'الموقع الشخصي',
    href: 'https://tarekragab.com',
    descEn: 'tarekragab.com',
    descAr: 'tarekragab.com',
  },
  {
    labelEn: 'LinkedIn',
    labelAr: 'لينكد إن',
    href: 'https://www.linkedin.com/in/tarek-ragab/',
    descEn: 'Work history',
    descAr: 'الخبرات',
  },
  {
    labelEn: 'Upwork',
    labelAr: 'Upwork',
    href: 'https://www.upwork.com/freelancers/~01f068ac7a77a08223',
    descEn: 'Freelance profile',
    descAr: 'العمل الحر',
  },
  {
    labelEn: 'GitHub',
    labelAr: 'GitHub',
    href: 'https://github.com/Tarek-Ragab-Abdelal',
    descEn: 'Open-source projects',
    descAr: 'مشاريع مفتوحة المصدر',
  },
  {
    labelEn: 'Source code',
    labelAr: 'كود التطبيق',
    href: 'https://github.com/Tarek-Ragab-Abdelal/gold_ingots_calc',
    descEn: 'gold_ingots_calc on GitHub',
    descAr: 'gold_ingots_calc على GitHub',
  },
];

function AboutContent({ lang }: Readonly<{ lang: Language }>) {
  const ar = lang === 'ar';

  return (
    <>
      <section className="panel profile" aria-labelledby="profile-name">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="avatar" src="https://tarekragab.com/images/profile.jpg" alt="" width={72} height={72} />
        <div>
          <h2 id="profile-name" className="panel-title">{ar ? 'طارق رجب' : 'Tarek Ragab'}</h2>
          <p className="profile-role">
            {ar ? 'مهندس برمجيات ومطور سحابي' : 'Full-stack software engineer and cloud developer'}
          </p>
          <p className="prose-text">
            {ar
              ? 'طارق مهندس برمجيات بخبرة تزيد عن 4 سنوات في بناء تطبيقات الويب وخطوط البيانات والحلول السحابية، ويعمل أساساً على .NET وReact وAzure.'
              : 'Tarek is a software engineer with more than 4 years of experience building web applications, data pipelines and cloud systems, mostly with .NET, React and Azure.'}
          </p>
        </div>
      </section>

      <section className="panel prose" aria-labelledby="app-title">
        <h2 id="app-title" className="panel-title">{ar ? 'عن الحاسبة' : 'About the calculator'}</h2>
        <p className="prose-text">
          {ar
            ? 'أداة مجانية لحساب قيمة الذهب بأسعار اليوم في مصر. تدعم عيارات 18 و21 و24 والجنيه الذهب وسبائك BTC من 5 إلى 100 جرام، وتحوّل المبالغ إلى ذهب والعكس.'
            : 'A free tool for pricing gold at today’s rate in Egypt. It covers 18K, 21K and 24K gold, the gold pound and BTC’s 5 to 100 g ingots, and converts cash to gold and back.'}
        </p>
        <ul className="facts">
          <li>{ar ? 'أسعار لحظية من لوحة BTC، مع تقدير احتياطي' : 'Live prices from BTC’s board, with a backup estimate'}</li>
          <li>{ar ? 'المصنعية من أسعار القطع الحالية، أو اكتبها بنفسك' : 'Workmanship read from current piece prices, or type your own'}</li>
          <li>{ar ? 'السجل محفوظ على جهازك فقط، بدون حساب' : 'History stays on your device, no account needed'}</li>
          <li>{ar ? 'بالعربية والإنجليزية' : 'In Arabic and English'}</li>
          <li>{ar ? 'مفتوح المصدر على GitHub' : 'Open source on GitHub'}</li>
        </ul>
      </section>

      <section className="panel prose" aria-labelledby="links-title">
        <h2 id="links-title" className="panel-title">{ar ? 'روابط' : 'Links'}</h2>
        <ul className="link-list">
          {socialLinks.map(link => (
            <li key={link.href}>
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="link-row">
                <span className="link-row-label">{ar ? link.labelAr : link.labelEn}</span>
                <span className="link-row-desc">{ar ? link.descAr : link.descEn}</span>
                <Icon name="external" size={14} />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="page-cta">
        <a href="/" className="btn btn-primary">{ar ? 'افتح الحاسبة' : 'Open the calculator'}</a>
      </div>
    </>
  );
}

export default function AboutClient() {
  return (
    <InfoPageLayout titleEn="About" titleAr="عن المطور" current="about">
      {(lang) => <AboutContent lang={lang} />}
    </InfoPageLayout>
  );
}
