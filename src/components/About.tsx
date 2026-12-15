import Link from 'next/link';
import { href } from '@/lib/routes';
import type { Language } from '@/lib/types';
import { Icon } from './icons';

const LINKS: { url: string; name: [ar: string, en: string]; about: [ar: string, en: string] }[] = [
  { url: 'https://www.tarekragab.com/', name: ['الموقع الشخصي', 'Portfolio'], about: ['tarekragab.com', 'tarekragab.com'] },
  { url: 'https://www.linkedin.com/in/tarek-ragab/', name: ['لينكد إن', 'LinkedIn'], about: ['الخبرات', 'Work history'] },
  { url: 'https://www.upwork.com/freelancers/~01f068ac7a77a08223', name: ['Upwork', 'Upwork'], about: ['العمل الحر', 'Freelance profile'] },
  { url: 'https://github.com/Tarek-Ragab-Abdelal', name: ['GitHub', 'GitHub'], about: ['مشاريع مفتوحة المصدر', 'Open-source projects'] },
  { url: 'https://github.com/Tarek-Ragab-Abdelal/gold_ingots_calc', name: ['كود التطبيق', 'Source code'], about: ['gold_ingots_calc', 'gold_ingots_calc'] },
];

export default function About({ lang }: Readonly<{ lang: Language }>) {
  const ar = lang === 'ar';
  const i = ar ? 0 : 1;
  const facts = ar
    ? ['أسعار لحظية من لوحة BTC في مصر، وتقدير من السعر العالمي في 23 دولة أخرى', 'المصنعية من أسعار القطع الحالية، أو اكتبها بنفسك', 'ما تحفظه يبقى على جهازك فقط، بدون حساب', 'بالعربية والإنجليزية', 'مفتوح المصدر على GitHub']
    : ['Live prices from BTC’s board in Egypt, and an estimate from the world price in 23 other countries', 'Workmanship read from current piece prices, or type your own', 'What you save stays on your device, no account needed', 'In Arabic and English', 'Open source on GitHub'];
  return (
    <div className="wrap article">
      <h1>{ar ? 'عن المطور' : 'About the developer'}</h1>
      <section className="card profile">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="https://tarekragab.com/images/profile.jpg" alt="" width={72} height={72} />
        <div>
          <h2>{ar ? 'طارق رجب' : 'Tarek Ragab'}</h2>
          <p className="note">{ar ? 'مهندس برمجيات ومطور سحابي' : 'Software engineer and cloud developer'}</p>
          <p>
            {ar
              ? 'طارق مهندس برمجيات بخبرة تزيد عن 4 سنوات في بناء تطبيقات الويب وخطوط البيانات والحلول السحابية، ويعمل أساساً على \u200E.NET\u200E وReact وAzure.' /* the marks keep the dot in front of NET */
              : 'Tarek is a software engineer with more than 4 years of experience building web applications, data pipelines and cloud systems, mostly with .NET, React and Azure.'}
          </p>
        </div>
      </section>
      <section className="card">
        <h2>{ar ? 'عن الحاسبة' : 'About the calculator'}</h2>
        <ul className="facts">{facts.map(f => <li key={f}>{f}</li>)}</ul>
      </section>
      <section className="card">
        <h2>{ar ? 'روابط' : 'Links'}</h2>
        <ul className="links">
          {LINKS.map(l => (
            <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer"><strong>{l.name[i]}</strong><span className="note">{l.about[i]}</span><Icon name="external" size={14} /></a></li>
          ))}
        </ul>
      </section>
      <Link href={href('value', lang)} className="cta cta-gold">{ar ? 'افتح الحاسبة' : 'Open the calculator'}</Link>
    </div>
  );
}
