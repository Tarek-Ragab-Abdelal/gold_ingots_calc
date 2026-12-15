import Link from 'next/link';
import { href, type ToolId } from '@/lib/routes';
import type { Language } from '@/lib/types';
import { toolName } from './content';
import { Icon } from './icons';

const STEPS: Record<Language, { tool: ToolId; text: string }[]> = {
  ar: [
    { tool: 'value', text: 'اختر المنتج واكتب العدد والوزن. ترى ما ستدفعه اليوم بالمصنعية، وما ستحصل عليه لو بعته، والفرق بينهما. المصنعية للجرام تقل كلما زاد وزن القطعة، ويمكنك كتابة رقم التاجر بدلاً منها.' },
    { tool: 'budget', text: 'اكتب المبلغ واختر سبائك أو جنيهات. نعرض القطع التي تعطيك أكبر وزن، والباقي معك، وقيمتها لو بعتها اليوم.' },
    { tool: 'shop', text: 'اكتب عيار القطعة ووزنها والسعر الذي طلبه المحل. ترى ما تدفعه فوق قيمة الذهب، مقارنةً بمصنعية السبائك والجنيه. إذا ذكر المحل المصنعية فاكتبها لترى ما يتبقى من ضريبة ودمغة وربح.' },
    { tool: 'zakat', text: 'اكتب وزن الذهب المدّخر من كل عيار إذا مر عليه عام هجري. نقارنه بالنصاب ونحسب 2.5% منه بالنقود أو بالذهب.' },
  ],
  en: [
    { tool: 'value', text: 'Pick a product and enter the pieces and weight. You see what you would pay today with workmanship, what you would get if you sold, and the difference. Workmanship per gram falls as the piece gets heavier, and you can type the dealer’s figure instead.' },
    { tool: 'budget', text: 'Enter an amount and choose ingots or gold pounds. We show the pieces that give you the most gold, what is left over, and what they would sell for today.' },
    { tool: 'shop', text: 'Enter the karat, weight and the price the shop asked for. You see what you pay above the gold, next to the workmanship on ingots and pounds. If the shop quotes its workmanship, enter it to see what is left as tax, stamp and margin.' },
    { tool: 'zakat', text: 'Enter the weight of saved gold in each karat once a lunar year has passed. We compare it with the nisab and work out 2.5%, in cash or in gold.' },
  ],
};

const FAQ: Record<Language, [q: string, a: string][]> = {
  ar: [
    ['من أين تأتي الأسعار؟', 'في مصر من لوحة أسعار BTC (مركز تداول السبائك) اللحظية. إذا تعذّر الوصول إليها نعرض تقديراً من السعر العالمي مع تنبيه. في باقي الدول نحوّل السعر الأمريكي إلى عملتك، وهو تقدير قبل المصنعية والضريبة. تأكد من التاجر قبل الشراء أو البيع.'],
    ['متى تتحدث الأسعار؟', 'كل 5 دقائق طالما الصفحة مفتوحة، وعند العودة إليها.'],
    ['هل أسترد المصنعية عند البيع؟', 'لا. يدفع التاجر سعر البيع: سعر الجرام للذهب بالوزن، أو سعر القطعة للجنيهات والسبائك.'],
    ['كيف أحفظ حساباً؟', 'اضغط حفظ تحت النتيجة. يظهر زر بعدد الحسابات المحفوظة، ومنه تفتح أي حساب بأسعار اليوم أو تحذفه.'],
    ['هل تُحفظ بياناتي عبر الإنترنت؟', 'لا. ما تكتبه ومحفوظاتك وإعداداتك تبقى على جهازك.'],
    ['هل تعمل الحاسبة بدون إنترنت؟', 'نعم بعد فتحها مرة، بآخر أسعار محفوظة.'],
  ],
  en: [
    ['Where do the prices come from?', 'In Egypt, from the live board of BTC (Bullion Trading Center). If it can’t be reached we show an estimate from the world price and say so. Elsewhere we convert the US gold price to your currency, which is an estimate before workmanship and tax. Always confirm with your dealer before you buy or sell.'],
    ['When do prices update?', 'Every 5 minutes while the page is open, and when you come back to it.'],
    ['Do I get the workmanship back when I sell?', 'No. The dealer pays the sell price: per gram for gold by weight, or per piece for pounds and ingots.'],
    ['How do I save a calculation?', 'Press Save under the result. A button then shows how many you have saved. Open it to see any of them at today’s prices, or to delete one.'],
    ['Is my data stored online?', 'No. What you type, your saved calculations and your settings stay on your device.'],
    ['Does it work offline?', 'Yes, once you have opened it, with the last saved prices.'],
  ],
};

export default function Guide({ lang }: Readonly<{ lang: Language }>) {
  const ar = lang === 'ar';
  return (
    <div className="wrap article">
      <h1>{ar ? 'طريقة استخدام الحاسبة' : 'How to use the calculator'}</h1>
      <section className="card">
        <h2>{ar ? 'الأدوات الأربع' : 'The four tools'}</h2>
        <ul className="guide-tools">
          {STEPS[lang].map(s => (
            <li key={s.tool}>
              <Icon name={s.tool} />
              <div><h3><Link href={href(s.tool, lang)}>{toolName(s.tool, lang)}</Link></h3><p>{s.text}</p></div>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>{ar ? 'أسئلة شائعة' : 'Common questions'}</h2>
        <dl className="guide-faq">{FAQ[lang].map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
      </section>
      <Link href={href('value', lang)} className="cta cta-gold">{ar ? 'افتح الحاسبة' : 'Open the calculator'}</Link>
    </div>
  );
}
