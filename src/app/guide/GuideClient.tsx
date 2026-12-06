'use client';

import InfoPageLayout from '@/components/InfoPageLayout';
import type { Language } from '@/lib/types';

const steps = {
  en: [
    {
      title: 'Check today’s prices',
      description:
        'The board at the top shows BTC’s live buy and sell prices per gram for 24K and 21K, an 18K estimate (75% of 24K), and the USD/EGP rate. Open "Coins and ingots" for the gold pound, 5 to 100 g ingots and the ounce. It refreshes every 5 minutes while the page is open, or press "Refresh".',
    },
    {
      title: 'Choose a direction',
      description:
        '"Gold to cash" prices gold you have or want to buy. "Cash to gold" shows how much gold a budget buys.',
    },
    {
      title: 'Pick a product',
      description:
        'Pick gold by the gram (24K, 21K, 18K) for jewelry or loose gold, or a coin or ingot. Coins and ingots use the dealer’s own piece price, workmanship included.',
    },
    {
      title: 'Enter your numbers',
      description:
        'For gold by the gram, enter how many pieces and the weight of each. For a coin or ingot, just the count. For "Cash to gold", enter your budget and choose whole pieces (the best mix of ingots or pounds) or gold by the gram. The result updates as you type.',
    },
    {
      title: 'Read the result',
      description:
        'You see what you would pay to buy, what you would get if you sold, and how much you lose buying and selling right away. For a budget you see the grams you get, the pieces, and the money left.',
    },
    {
      title: 'Save and reopen',
      description:
        'Press "Save" to keep a calculation. Open "Saved" to reopen one at today’s prices, or delete it. Everything stays on your device.',
    },
  ],
  ar: [
    {
      title: 'راجع أسعار اليوم',
      description:
        'تعرض اللوحة في الأعلى أسعار BTC اللحظية للشراء والبيع لجرام عيار 24 و21، وسعراً تقديرياً لعيار 18 (75% من عيار 24)، وسعر الدولار. افتح "الجنيهات والسبائك" لترى الجنيه الذهب والسبائك من 5 إلى 100 جرام والأونصة. تتحدث الأسعار كل 5 دقائق طالما الصفحة مفتوحة، أو اضغط "تحديث".',
    },
    {
      title: 'اختر نوع العملية',
      description:
        '"ذهب إلى نقود" لحساب سعر ذهب تملكه أو تريد شراءه. "نقود إلى ذهب" لمعرفة كمية الذهب التي يشتريها مبلغ معين.',
    },
    {
      title: 'اختر المنتج',
      description:
        'اختر الذهب بالجرام (عيار 24 أو 21 أو 18) للمشغولات أو الذهب الكسر، أو جنيهاً أو سبيكة. الجنيهات والسبائك تُحسب بسعر القطعة لدى التاجر شاملاً المصنعية.',
    },
    {
      title: 'أدخل الأرقام',
      description:
        'للذهب بالجرام أدخل عدد القطع ووزن كل قطعة. للجنيه أو السبيكة أدخل العدد فقط. في "نقود إلى ذهب" أدخل المبلغ واختر قطعاً كاملة (أفضل توزيع للسبائك أو الجنيهات) أو الشراء بالجرام. تتحدث النتيجة أثناء الكتابة.',
    },
    {
      title: 'اقرأ النتيجة',
      description:
        'ترى ما ستدفعه عند الشراء، وما ستحصل عليه عند البيع، والفرق لو اشتريت وبعت فوراً. وللمبلغ ترى الجرامات والقطع والمبلغ المتبقي.',
    },
    {
      title: 'احفظ وافتح لاحقاً',
      description:
        'اضغط "حفظ" لحفظ الحساب. افتح "المحفوظات" لإعادة فتح أي حساب بأسعار اليوم أو حذفه. كل شيء يبقى على جهازك.',
    },
  ],
};

const faqs = {
  en: [
    {
      q: 'Where do the prices come from?',
      a: 'From the live board of BTC (Bullion Trading Center), the same prices its branches use. If BTC can’t be reached, the app shows an estimate from the world gold price and the dollar rate, and says so. Always confirm with your dealer before you buy or sell.',
    },
    {
      q: 'What is the workmanship fee?',
      a: 'What the dealer adds on top of the gold price for making and stamping. For coins and ingots it is already in the piece price. For gold by the gram, the app estimates it from BTC’s current piece prices (the piece price per gram minus the gram price). For jewelry, type your jeweler’s fee.',
    },
    {
      q: 'Do I get the workmanship back when I sell?',
      a: 'No. When you sell, the dealer pays the sell price: the gram sell price for gold by weight, or the piece sell price for coins and ingots. BTC refunds part of the workmanship on its own products through its cash-back policy, which its sell prices already reflect.',
    },
    {
      q: 'How is the best mix of pieces worked out?',
      a: 'The app tries the combinations of BTC’s ingots (or gold pounds for 21K) that fit your budget and picks the one that gets you the most grams. Bigger pieces cost less workmanship per gram, so they usually win.',
    },
    {
      q: 'Is my data stored online?',
      a: 'No. Your calculations, saved items and settings stay on your device. Nothing is sent to any server.',
    },
    {
      q: 'Does the app work offline?',
      a: 'Yes, once you have opened it. It uses the last prices it fetched and shows how old they are. Add it to your home screen to use it like an app.',
    },
  ],
  ar: [
    {
      q: 'من أين تأتي الأسعار؟',
      a: 'من لوحة أسعار BTC (مركز تداول السبائك) اللحظية، وهي نفس الأسعار في فروعها. إذا تعذّر الوصول إلى BTC يعرض التطبيق تقديراً من السعر العالمي للذهب وسعر الدولار مع تنبيه. تأكد دائماً من التاجر قبل الشراء أو البيع.',
    },
    {
      q: 'ما هي المصنعية؟',
      a: 'ما يضيفه التاجر فوق سعر الذهب مقابل التصنيع والدمغة. للجنيهات والسبائك هي داخلة في سعر القطعة. للذهب بالجرام يقدّرها التطبيق من أسعار قطع BTC الحالية (سعر القطعة للجرام ناقص سعر الجرام). للمشغولات اكتب مصنعية الصائغ.',
    },
    {
      q: 'هل أسترد المصنعية عند البيع؟',
      a: 'لا. عند البيع يدفع التاجر سعر البيع: سعر بيع الجرام للذهب بالوزن، أو سعر بيع القطعة للجنيهات والسبائك. ترد BTC جزءاً من المصنعية على منتجاتها ضمن سياسة الكاش باك، وأسعار البيع لديها تشمل ذلك.',
    },
    {
      q: 'كيف يُحسب أفضل توزيع للقطع؟',
      a: 'يجرّب التطبيق تركيبات سبائك BTC (أو الجنيهات لعيار 21) التي يغطيها المبلغ ويختار ما يعطيك أكبر وزن. القطع الأكبر مصنعيتها أقل للجرام، لذلك تفوز غالباً.',
    },
    {
      q: 'هل تُحفظ بياناتي عبر الإنترنت؟',
      a: 'لا. حساباتك ومحفوظاتك وإعداداتك تبقى على جهازك. لا يُرسَل شيء إلى أي خادم.',
    },
    {
      q: 'هل يعمل التطبيق بدون إنترنت؟',
      a: 'نعم بعد فتحه مرة. يستخدم آخر أسعار حمّلها ويوضح عمرها. أضفه إلى الشاشة الرئيسية لاستخدامه كتطبيق.',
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
