// Tool names and the questions under each tool.
import type { MarketId } from '@/lib/markets';
import type { ToolId } from '@/lib/routes';
import type { Language } from '@/lib/types';

type Text = readonly [ar: string, en: string];
const pick = (x: Text, lang: Language) => x[lang === 'ar' ? 0 : 1];

const NAMES: Record<ToolId, { full: Text; short: Text }> = {
  value: { full: ['قيمة ذهبي', 'Value my gold'], short: ['القيمة', 'Value'] },
  budget: { full: ['أشتري بميزانيتي', 'Buy on a budget'], short: ['الميزانية', 'Budget'] },
  shop: { full: ['افحص سعر المحل', 'Check a shop’s price'], short: ['سعر المحل', 'Shop price'] },
  zakat: { full: ['زكاة الذهب', 'Gold zakat'], short: ['الزكاة', 'Zakat'] },
};
export const toolName = (tool: ToolId, lang: Language, size: 'full' | 'short' = 'full') => pick(NAMES[tool][size], lang);

const FATWA = 'https://www.dar-alifta.org/ar/fatwa/details/';
interface Question { q: Text; a: Text; /** Only true of Egypt's prices. */ egypt?: boolean; /** Dar al-Ifta's ruling. */ fatwa?: string }

const QUESTIONS: Record<ToolId, Question[]> = {
  value: [
    {
      q: ['ما هي المصنعية؟', 'What is workmanship?'],
      a: ['ما يضيفه التاجر فوق سعر الذهب. في السبائك والجنيهات هي داخلة في سعر القطعة، ولا تسترد قيمتها عند البيع.', 'What the dealer adds on top of the gold price. For ingots and pounds it is already in the piece price, and you don’t get it back when you sell.'],
    },
    {
      egypt: true,
      q: ['لماذا سعر البيع أقل من سعر الشراء؟', 'Why is the sell price lower than the buy price?'],
      a: ['التاجر يشتري منك بسعر أقل مما يبيع به، والفرق هو هامشه. تجد السعرين في اللوحة.', 'Dealers buy back for less than they sell at, and keep the gap. The board shows both prices.'],
    },
    {
      egypt: true,
      q: ['هل الموقع تابع لشركة BTC؟', 'Is this site run by BTC?'],
      a: ['لا. هذه أداة مستقلة تعرض الأسعار المنشورة على لوحة BTC.', 'No. This is an independent tool that shows the prices published on BTC’s board.'],
    },
  ],
  budget: [
    {
      egypt: true,
      q: ['سبائك أم جنيهات؟', 'Ingots or gold pounds?'],
      a: ['السبائك عيار 24 والجنيه عيار 21. قارن مصنعية الجرام في الجدول، وانتبه أن جرام عيار 21 فيه 87.5% ذهباً خالصاً.', 'Ingots are 24K and the pound is 21K. Compare workmanship per gram in the table, and remember a gram of 21K is 87.5% pure gold.'],
    },
    {
      egypt: true,
      q: ['كيف تُختار القطع؟', 'How are the pieces chosen?'],
      a: ['نقارن توليفات القطع المتاحة ونعرض التي تعطيك أكبر وزن ضمن ميزانيتك.', 'We compare mixes of the available pieces and show the one that gives you the most gold within your budget.'],
    },
  ],
  shop: [
    {
      q: ['هل أعرف ربح المحل بالضبط؟', 'Can I see the shop’s exact profit?'],
      a: ['ليس من السعر وحده. السعر يكشف ما تدفعه فوق الذهب، وهو مصنعية وضريبة ودمغة وربح معاً. اسأل عن المصنعية واكتبها لتعرف الباقي.', 'Not from the price alone. It shows what you pay above the gold, which is workmanship, tax, stamp and margin together. Ask for the workmanship and enter it to see the rest.'],
    },
    {
      q: ['ماذا عن الفصوص؟', 'What about stones?'],
      a: ['اطلب وزن الذهب بدون الفصوص، واكتب هذا الوزن.', 'Ask for the gold weight without the stones, and enter that weight.'],
    },
    {
      q: ['كيف أتأكد من العيار؟', 'How do I check the karat?'],
      a: ['ابحث عن الرقم المختوم: 750 عيار 18، و875 عيار 21، و916 عيار 22، و999 عيار 24.', 'Look for the stamped number: 750 is 18K, 875 is 21K, 916 is 22K and 999 is 24K.'],
    },
  ],
  zakat: [
    {
      fatwa: '22484',
      q: ['هل على الحلي الملبوسة زكاة؟', 'Is there zakat on jewellery I wear?'],
      a: ['ترى دار الإفتاء المصرية أنه لا زكاة في الذهب المتخذ للزينة، وتجب في المدّخر إذا بلغ النصاب ومر عليه عام.', 'Egypt’s Dar al-Ifta says gold worn for adornment owes none. Saved gold does, once it reaches the nisab and a lunar year passes.'],
    },
    {
      fatwa: '21692',
      q: ['لماذا عيار 21 للنصاب؟', 'Why 21K for the nisab?'],
      a: ['هو اختيار دار الإفتاء المصرية لأنه المتعارف عليه في مصر. يعتمد آخرون عيار 24، فاختر ما تتبعه.', 'It is Dar al-Ifta’s choice, based on common use in Egypt. Others use 24K, so pick the one you follow.'],
    },
    {
      q: ['بأي سعر تُحسب القيمة؟', 'Which price is used?'],
      a: ['بسعر بيعك للتاجر اليوم، بدون مصنعية. خارج مصر نستخدم السعر العالمي. هذا الحساب للاسترشاد، واسأل دار الإفتاء عن حالتك.', 'The price a dealer pays you today, without workmanship. Outside Egypt it is the world price. Treat this as guidance and ask a scholar about your own case.'],
    },
  ],
};

const ELSEWHERE: Question = {
  q: ['من أين يأتي السعر خارج مصر؟', 'Where does the price outside Egypt come from?'],
  a: ['السعر الأمريكي محوّلاً إلى عملتك بسعر الصرف. هو تقدير قبل المصنعية والضريبة، وسعر المحل المحلي قد يختلف.', 'The US gold price converted to your currency at today’s rate. It is an estimate before workmanship and tax, and local shops may differ.'],
};

export function toolFaq(tool: ToolId, lang: Language, market: MarketId): { q: string; a: React.ReactNode }[] {
  const list = QUESTIONS[tool].filter(x => market === 'eg' || !x.egypt);
  if (market !== 'eg' && tool !== 'zakat') list.push(ELSEWHERE);
  return list.map(x => ({
    q: pick(x.q, lang),
    a: x.fatwa
      ? <>{pick(x.a, lang)} <a href={`${FATWA}${x.fatwa}/`} target="_blank" rel="noopener noreferrer">{lang === 'ar' ? 'نص الفتوى' : 'Read the fatwa (Arabic)'}</a></>
      : pick(x.a, lang),
  }));
}
