'use client';

import Link from 'next/link';
import { impliedFee, piecesOf } from '@/lib/calculator';
import { placeName } from '@/lib/markets';
import { TOOLS, href, type ToolId } from '@/lib/routes';
import { useApp } from './AppProvider';
import BudgetTool from './BudgetTool';
import { toolFaq, toolName } from './content';
import { Icon } from './icons';
import { InstallCard } from './Install';
import PriceNotice from './PriceNotice';
import ShopTool from './ShopTool';
import { Hallmark, Help, useKaratName } from './ui';
import ValueTool from './ValueTool';
import ZakatTool from './ZakatTool';

const BODY = { value: ValueTool, budget: BudgetTool, shop: ShopTool, zakat: ZakatTool };

export default function ToolPage({ tool }: Readonly<{ tool: ToolId }>) {
  const { t, lang, market, isBoard } = useApp();
  const Body = BODY[tool];
  const place = placeName(market, lang);

  const intro: Record<ToolId, [title: string, text: string]> = {
    value: [
      t(`حاسبة الذهب بأسعار اليوم في ${place}`, `Gold calculator, today’s prices in ${place}`),
      market === 'eg'
        ? t('أسعار BTC للسبائك والجنيهات وعيارات 18 و21 و24، بالمصنعية.', 'BTC prices for ingots, gold pounds and 18K, 21K and 24K, workmanship included.')
        : t('السعر الأمريكي لعيارات 18 و21 و22 و24 بعملتك. تقدير قبل المصنعية والضريبة.', 'The US gold price for 18K, 21K, 22K and 24K in your currency. An estimate before workmanship and tax.'),
    ],
    budget: [
      t('كم ذهباً أشتري بميزانيتي؟', 'How much gold can I buy?'),
      isBoard
        ? t('اكتب المبلغ ونختار لك السبائك أو الجنيهات التي تعطيك أكبر وزن.', 'Enter an amount and we pick the ingots or pounds that give you the most gold.')
        : t('اكتب المبلغ لتعرف كم جراماً يشتري من كل عيار.', 'Enter an amount to see how many grams of each karat it buys.'),
    ],
    shop: [
      t('هل سعر المحل عادل؟', 'Is the shop’s price fair?'),
      t('اكتب الوزن والسعر المطلوب لتعرف كم تدفع فوق قيمة الذهب.', 'Enter the weight and the price you were quoted to see how much is on top of the gold.'),
    ],
    zakat: [
      t('حاسبة زكاة الذهب', 'Gold zakat calculator'),
      t('اعرف هل بلغ ذهبك النصاب وكم زكاته بسعر اليوم.', 'See if your gold reaches the nisab, and what is due at today’s price.'),
    ],
  };
  const [title, text] = intro[tool];

  return (
    <div className="wrap">
      <div className="tool-head">
        <div className="label-row">
          <h1>{title}</h1>
          <Help className="phone-only">{text} <Updated /></Help>
        </div>
        <p>{text}</p>
      </div>
      <PriceNotice />
      {tool === 'value' && <PriceStrip />}
      <div className="workspace">
        <section className="card tool" aria-label={toolName(tool, lang)}>
          <nav className="rail" aria-label={t('الأدوات', 'Tools')}>
            {TOOLS.map(x => (
              <Link key={x} href={href(x, lang, market)} aria-current={x === tool ? 'page' : undefined}>
                <Icon name={x} /><span>{toolName(x, lang)}</span>
              </Link>
            ))}
          </nav>
          <div className="panes"><Body /></div>
        </section>
        <Board />
      </div>
      {(tool === 'value' || tool === 'budget') && isBoard && <Pieces />}
      <InstallCard />
      <section className="section" aria-labelledby="faq-title">
        <h2 id="faq-title">{t('أسئلة شائعة', 'Common questions')}</h2>
        <div className="card questions">
          {toolFaq(tool, lang, market).map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
      </section>
    </div>
  );
}

/** Where the prices on screen come from and how old they are. */
function Updated() {
  const { t, lang, loc, snapshot, isBoard, now, ready } = useApp();
  // The static page shows a date; "5 min ago" only makes sense once it is open.
  const when = ready
    ? loc.ago(now - snapshot.fetchedAt)
    : new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { dateStyle: 'long', timeZone: 'Africa/Cairo' }).format(snapshot.fetchedAt);
  return (
    <span suppressHydrationWarning>
      {isBoard ? t(`لوحة BTC، ${when}.`, `BTC’s board, ${when}.`) : t(`تقدير من السعر العالمي، ${when}.`, `Estimate from the world price, ${when}.`)}
    </span>
  );
}

function PriceStrip() {
  const { t, products, isBoard, moneyShort } = useApp();
  const karat = useKaratName();
  // Millions (Lebanon, Indonesia) don't fit four across on a phone.
  const long = products.some(p => p.kind === 'gram' && p.ask >= 1e6);
  return (
    <section className={long ? 'card strip strip-long' : 'card strip'} aria-label={t('سعر الجرام اليوم', 'Price per gram today')}>
      {products.filter(p => p.kind === 'gram').map(p => (
        <div key={p.id}>
          <p className="note">{karat(p.karat)}</p>
          <p className="num strip-price">{moneyShort(p.ask)}</p>
          {isBoard && <p className="strip-sell">{t('بيع', 'Sell')} {moneyShort(p.bid)}</p>}
        </div>
      ))}
    </section>
  );
}

function Board() {
  const { t, currency, products, isBoard, money, refresh, refreshing } = useApp();
  return (
    <section className="card board" aria-labelledby="board-title">
      <div className="board-head">
        <h2 id="board-title">{t('سعر الجرام اليوم', 'Price per gram today')}</h2>
        <span className="note">{currency}</span>
      </div>
      <table className="prices">
        <thead>
          <tr>
            <th scope="col">{t('العيار', 'Karat')}</th>
            <th scope="col" className="end">{isBoard ? t('شراء', 'Buy') : t('السعر', 'Price')}</th>
            {isBoard && <th scope="col" className="end">{t('بيع', 'Sell')}</th>}
          </tr>
        </thead>
        <tbody>
          {products.filter(p => p.kind === 'gram').map(p => (
            <tr key={p.id}>
              <th scope="row"><Hallmark karat={p.karat} /></th>
              <td className="end num board-buy">{money(p.ask)}</td>
              {isBoard && <td className="end num board-sell">{money(p.bid)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="label-row board-foot note">
        <Updated />
        <Help>
          {isBoard
            ? t('عيار 18 تقديري، محسوب من سعر عيار 24.', '18K is an estimate, worked out from the 24K price.')
            : t('قبل المصنعية والضريبة. سعر المحل المحلي قد يختلف.', 'Before workmanship and tax. Local shop prices may differ.')}
        </Help>
        <button type="button" className={refreshing ? 'icon-button board-refresh is-busy' : 'icon-button board-refresh'}
          aria-label={t('تحديث الأسعار', 'Refresh prices')} onClick={refresh}>
          <Icon name="refresh" size={16} />
        </button>
      </div>
    </section>
  );
}

function Pieces() {
  const { t, loc, products, currency, money } = useApp();
  const rows = [...piecesOf(products, '21k'), ...piecesOf(products, '24k')];
  return (
    <section className="section" aria-labelledby="pieces-title">
      <div className="label-row section-head">
        <h2 id="pieces-title">{t('سبائك وجنيهات BTC اليوم', 'BTC ingots and gold pounds today')}</h2>
        <Help>{t('الرقم بعد علامة + هو مصنعية الجرام. كلما كبرت السبيكة قلّت.', 'The figure after + is workmanship per gram. The bigger the ingot, the lower it is.')}</Help>
      </div>
      <div className="card pieces">
        <table className="prices">
          <thead>
            <tr>
              <th scope="col">{t('القطعة', 'Piece')}</th>
              <th scope="col" className="end">{t('شراء', 'Buy')}{t('، ', ', ')}{currency}</th>
              <th scope="col" className="end">{t('بيع', 'Sell')}{t('، ', ', ')}{currency}</th>
              <th scope="col" className="end wide-only">{t('مصنعية الجرام', 'Workmanship/g')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(p => {
              const fee = `+${loc.formatNumber(impliedFee(p, products.find(g => g.kind === 'gram' && g.karat === p.karat)) ?? 0, 1)}`;
              return (
                <tr key={p.id}>
                  <th scope="row">
                    <span className="piece">
                      <Hallmark karat={p.karat} />
                      <span>{loc.productName(p.name)}</span>
                      <span className="piece-fee"><span className="num" dir="ltr">{fee}</span> {t('للجرام', 'per g')}</span>
                    </span>
                  </th>
                  <td className="end num piece-buy">{money(p.ask, 0)}</td>
                  <td className="end num">{money(p.bid, 0)}</td>
                  <td className="end num wide-only"><span dir="ltr">{fee}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
