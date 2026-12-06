'use client';

import InfoPageLayout from '@/components/InfoPageLayout';
import type { Language } from '@/lib/types';

const steps = {
  en: [
    {
      title: 'Check today’s prices',
      description:
        'When the app opens, it automatically fetches live gold prices from the market. You can see current buy and sell prices for 18K, 21K, and 24K gold, plus the USD/EGP exchange rate. Press "Refresh" at any time to get the latest rates.',
    },
    {
      title: 'Pick a product',
      description:
        'In the calculator section, open the "Product" list. Choose from options such as gold ingots (5g, 10g, 20g, 50g, 100g), the gold ounce, or 21K/24K gold coins. Each product shows its live price next to the name.',
    },
    {
      title: 'Choose a direction',
      description:
        'Pick your calculation direction: "Gold to cash" to find out how much your gold is worth in EGP, or "Cash to gold" to discover how much gold you can buy with a specific amount of money.',
    },
    {
      title: 'Enter your numbers',
      description:
        'For "Gold to cash": enter the number of pieces and (optionally) the weight per piece. For "Cash to gold": enter your budget in EGP and choose whether you want whole pieces or allow fractional grams. Fees are calculated automatically based on the gold type.',
    },
    {
      title: 'Calculate',
      description:
        'Tap the "Calculate" button. The app instantly shows you buy price, sell price, total value, fees, and final amounts. For "Cash to gold" it also shows the optimal breakdown of pieces you can get.',
    },
    {
      title: 'Save and review',
      description:
        'Hit "Save" to store the current calculation in your history. Open "History" any time to review your past calculations. All data is saved locally on your device — no account required.',
    },
    {
      title: 'Share the app',
      description:
        'Use the "Share" button to copy the app link and send it to friends or family who want to check gold prices or do their own calculations.',
    },
  ],
  ar: [
    {
      title: 'راجع أسعار اليوم',
      description:
        'عند فتح التطبيق، يجلب الأسعار تلقائياً من السوق. يمكنك رؤية أسعار الشراء والبيع الحالية لعيار 18 و21 و24، بالإضافة إلى سعر صرف الدولار/الجنيه. اضغط "تحديث" في أي وقت للحصول على أحدث الأسعار.',
    },
    {
      title: 'اختر المنتج',
      description:
        'في قسم الحاسبة، افتح قائمة "المنتج". اختر من بين السبائك (5 جرام، 10 جرام، 20 جرام، 50 جرام، 100 جرام)، أو أونصة الذهب، أو ذهب عيار 21/24. يظهر السعر الحالي بجانب كل منتج.',
    },
    {
      title: 'اختر نوع العملية',
      description:
        'اختر اتجاه العملية: "ذهب إلى نقود" لمعرفة قيمة الذهب الذي تملكه بالجنيه المصري، أو "نقود إلى ذهب" لمعرفة كمية الذهب التي يمكنك شراؤها بمبلغ معين.',
    },
    {
      title: 'أدخل الأرقام',
      description:
        'لـ"ذهب إلى نقود": أدخل عدد القطع و(اختياريًا) وزن القطعة. لـ"نقود إلى ذهب": أدخل ميزانيتك بالجنيه المصري واختر ما إذا كنت تريد قطعًا كاملة أو السماح بالجرامات الكسرية. تُحسب الرسوم تلقائيًا بناءً على نوع الذهب.',
    },
    {
      title: 'احسب',
      description:
        'اضغط زر "احسب". يعرض التطبيق فوراً سعر الشراء والبيع والقيمة الإجمالية والرسوم والمبالغ النهائية. في وضع "نقود إلى ذهب" يظهر أيضاً التوزيع الأمثل للقطع.',
    },
    {
      title: 'احفظ وراجع',
      description:
        'اضغط "حفظ" لتخزين الحساب الحالي في السجل. افتح "السجل" في أي وقت لمراجعة حساباتك السابقة. تُحفظ جميع البيانات محلياً على جهازك — لا يلزم إنشاء حساب.',
    },
    {
      title: 'شارك التطبيق',
      description:
        'استخدم زر "مشاركة" لنسخ رابط التطبيق وإرساله لأصدقائك أو عائلتك ممن يريدون التحقق من أسعار الذهب أو إجراء حساباتهم الخاصة.',
    },
  ],
};

const faqs = {
  en: [
    {
      q: 'How accurate are the gold prices?',
      a: 'Prices are fetched live from market APIs. In rare cases when the primary source is unavailable, the app uses a backup source and shows a warning. Always verify with an official dealer before making transactions.',
    },
    {
      q: 'What is the workmanship fee?',
      a: 'Gold dealers charge a fabrication or workmanship fee per gram on top of the raw gold price. The app automatically applies realistic fee rates based on gold type (e.g., higher fees for smaller ingots). You can also set a custom fee for 18K gold.',
    },
    {
      q: 'What does "Gold to cash" mean?',
      a: 'This mode calculates the total value of gold you own. Enter the product, quantity, and the app shows you how much you would receive if you sell it (bid price) and how much it would cost to buy more (ask price).',
    },
    {
      q: 'What does "Cash to gold" mean?',
      a: 'This mode calculates how much gold you can purchase with a given budget. The app shows the maximum whole pieces (e.g., ingots) you can buy and any remaining money, or the equivalent in grams if you select fractional mode.',
    },
    {
      q: 'Is my data stored online?',
      a: 'No. All calculations and history are stored locally on your device using the browser\'s localStorage. Nothing is sent to any server.',
    },
    {
      q: 'Does the app work offline?',
      a: 'The app works offline for calculations using the last cached prices. You need an internet connection to refresh live prices.',
    },
  ],
  ar: [
    {
      q: 'ما مدى دقة أسعار الذهب؟',
      a: 'تُجلب الأسعار مباشرةً من واجهات برمجة السوق. في حالات نادرة عند تعذّر الوصول للمصدر الرئيسي، يستخدم التطبيق مصدراً احتياطياً مع تنبيه. تحقق دائماً من تاجر رسمي قبل إجراء أي معاملة.',
    },
    {
      q: 'ما هي المصنعية؟',
      a: 'يتقاضى تجار الذهب رسوم مصنعية أو صناعة لكل جرام إضافةً لسعر الذهب الخام. يطبّق التطبيق تلقائياً معدلات رسوم واقعية بناءً على نوع الذهب (مثل رسوم أعلى للسبائك الأصغر). يمكنك أيضاً تحديد رسوم مخصصة لعيار 18.',
    },
    {
      q: 'ماذا يعني "ذهب إلى نقود"؟',
      a: 'هذا الوضع يحسب القيمة الإجمالية للذهب الذي تملكه. أدخل المنتج والكمية، وسيوضح التطبيق المبلغ الذي ستحصل عليه عند البيع (سعر البيع) وتكلفة شراء المزيد (سعر الشراء).',
    },
    {
      q: 'ماذا يعني "نقود إلى ذهب"؟',
      a: 'هذا الوضع يحسب كمية الذهب التي يمكن شراؤها بميزانية محددة. يعرض التطبيق أقصى عدد من القطع الكاملة (مثل السبائك) التي يمكن شراؤها والمبلغ المتبقي، أو المعادل بالجرامات في وضع الجرامات الكسرية.',
    },
    {
      q: 'هل تُحفظ بياناتي عبر الإنترنت؟',
      a: 'لا. تُخزَّن جميع الحسابات والسجل محلياً على جهازك باستخدام localStorage في المتصفح. لا يُرسَل شيء إلى أي خادم.',
    },
    {
      q: 'هل يعمل التطبيق بدون إنترنت؟',
      a: 'يعمل التطبيق بدون إنترنت للحسابات باستخدام آخر أسعار مخزّنة. تحتاج إلى اتصال بالإنترنت لتحديث الأسعار اللحظية.',
    },
  ],
};

function GuideContent({ lang }: Readonly<{ lang: Language }>) {
  const ar = lang === 'ar';
  const stepList = ar ? steps.ar : steps.en;
  const faqList = ar ? faqs.ar : faqs.en;

  return (
    <>
      <p className="page-lede">
        {ar
          ? 'حاسبة الذهب BTC أداة مجانية لحساب قيمة الذهب بأسعار اليوم في مصر، سواء كنت تقيّم ذهباً تملكه أو تخطط لشراء سبائك.'
          : 'BTC Gold Calculator is a free tool for pricing gold at today’s rate in Egypt, whether you are valuing gold you own or planning to buy ingots.'}
      </p>

      <section className="panel prose" aria-labelledby="steps-title">
        <h2 id="steps-title" className="panel-title">{ar ? 'خطوة بخطوة' : 'Step by step'}</h2>
        <ol className="steps">
          {stepList.map((step, i) => (
            <li key={step.title} className="step">
              <span className="step-num num" aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className="step-title">{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel prose" aria-labelledby="faq-title">
        <h2 id="faq-title" className="panel-title">{ar ? 'أسئلة شائعة' : 'Questions'}</h2>
        <dl className="faq">
          {faqList.map(item => (
            <div key={item.q} className="faq-item">
              <dt>{item.q}</dt>
              <dd>{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="page-cta">
        <a href="/" className="btn btn-primary">{ar ? 'افتح الحاسبة' : 'Open the calculator'}</a>
      </div>
    </>
  );
}

export default function GuideClient() {
  return (
    <InfoPageLayout titleEn="How to use the calculator" titleAr="طريقة استخدام الحاسبة" current="guide">
      {(lang) => <GuideContent lang={lang} />}
    </InfoPageLayout>
  );
}
