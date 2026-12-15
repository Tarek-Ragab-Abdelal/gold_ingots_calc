'use client';

import Link from 'next/link';
import { useState } from 'react';
import { checkShopPrice, goldToMoney, gramProductFor, moneyToGold, zakatOn } from '@/lib/calculator';
import { placeName } from '@/lib/markets';
import { amount, moneyIn } from '@/lib/numbers';
import { TOOLS, href, type ToolId } from '@/lib/routes';
import type { GoldKarat } from '@/lib/types';
import { useApp } from './AppProvider';
import { toolName } from './content';
import { Icon } from './icons';
import { InstallButton } from './Install';
import PriceNotice from './PriceNotice';
import { Line, Roll, useKaratName } from './ui';

export default function Home() {
  const { t, lang, loc, market, currency, money, moneyShort, products, isBoard, builtRates } = useApp();
  const karatName = useKaratName();
  const place = placeName(market, lang);
  const [picked, setPicked] = useState<GoldKarat>('21k');
  const gram = gramProductFor(products, picked) ?? gramProductFor(products, '21k')!;

  // The same calculations the tools do, on example amounts at today's prices.
  const g21 = gramProductFor(products, '21k')!;
  const value = goldToMoney(g21, products, 1, 10, null);
  const budget = amount(moneyIn({ value: '250000', market: 'eg' }, market, builtRates));
  const grams = isBoard ? moneyToGold(gramProductFor(products, '24k')!, products, budget, 'pieces', null).grams : budget / g21.ask;
  const shopPrice = Number((12.5 * g21.ask * 1.06).toPrecision(3));
  const shop = checkShopPrice(g21, 12.5, shopPrice)!;
  const zakat = zakatOn(products, { '21k': 100 }, '21k')!;
  const g = t('جم', 'g');

  const tiles: Record<ToolId, { about: string; example: string; answer: string }> = {
    value: {
      about: t('قيمة أي قطعة أو سبيكة بسعر اليوم، شراءً وبيعاً.', 'What any piece or ingot costs today, and what it sells for.'),
      example: t('10 جم عيار 21', '10 g of 21K'),
      answer: `${moneyShort(value.buyTotal)} ${currency}`,
    },
    budget: {
      about: t('السبائك أو الجنيهات التي تعطيك أكبر وزن بمبلغك.', 'The ingots or pounds that give you the most gold for your money.'),
      example: `${money(budget, 0)} ${currency}`,
      answer: `${loc.formatNumber(grams)} ${g}`,
    },
    shop: {
      about: t('كم تدفع فوق قيمة الذهب، وكم تخسر لو بعته.', 'How much you pay above the gold, and what you lose if you sell.'),
      example: t(`12.5 جم بسعر ${moneyShort(shopPrice)} ${currency}`, `12.5 g for ${moneyShort(shopPrice)} ${currency}`),
      answer: t(`${shop.overPercent.toFixed(1)}% فوق الذهب`, `${shop.overPercent.toFixed(1)}% over the gold`),
    },
    zakat: {
      about: t('هل بلغ ذهبك النصاب، وكم زكاته.', 'Whether your gold reaches the nisab, and what is due.'),
      example: t('100 جم عيار 21 مدّخرة', '100 g of 21K saved'),
      answer: `${moneyShort(zakat.zakat)} ${currency}`,
    },
  };

  return (
    <div className="wrap">
      <section className="landing">
        <div>
          {/* Name BTC only while these are its prices. */}
          <h1>{isBoard
            ? t('سعر الذهب اليوم في مصر من BTC', 'BTC gold price today in Egypt')
            : t(`سعر الذهب اليوم في ${place}`, `Gold price today in ${place}`)}</h1>
          <p className="landing-lede">
            {t('اعرف قيمة الذهب قبل أن تبيع أو تشتري. ', 'Know what gold is worth before you buy or sell. ')}
            {isBoard
              ? t('حاسبة مجانية بأسعار سبائك وجنيهات BTC بالمصنعية، بدون حساب.', 'A free calculator with BTC’s ingot and gold pound prices, workmanship included. No account needed.')
              : t('حاسبة مجانية بأسعار اليوم، بدون حساب.', 'A free calculator with today’s prices. No account needed.')}
          </p>
          <div className="landing-actions">
            <Link className="cta cta-gold" href={href('value', lang, market)}>{t('افتح الحاسبة', 'Open the calculator')}</Link>
            <Link className="cta cta-line" href={href('shop', lang)}>{toolName('shop', lang)}</Link>
          </div>
        </div>
        <div className="ingot">
          <p>{t('سعر الجرام اليوم', 'Price per gram today')}</p>
          <p className="ingot-price"><Roll value={gram.ask} /> <span>{currency}</span></p>
          <p>{isBoard ? <>{t('تبيعه بسعر', 'Sells for')} <Roll value={gram.bid} /></> : t('قبل المصنعية والضريبة', 'Before workmanship and tax')}</p>
          <div className="ingot-karats" role="group" aria-label={t('العيار', 'Karat')}>
            {products.filter(p => p.kind === 'gram').map(p => (
              <button key={p.id} type="button" aria-pressed={p.karat === gram.karat} onClick={() => setPicked(p.karat)}>{karatName(p.karat)}</button>
            ))}
          </div>
        </div>
      </section>
      <PriceNotice />

      <section className="section section-first" aria-labelledby="tools-title">
        <h2 id="tools-title">{t('ماذا تريد أن تعرف؟', 'What do you want to know?')}</h2>
        <div className="card tiles">
          {TOOLS.map(x => (
            <Link key={x} href={href(x, lang, market)} className="tile">
              <span className="tile-name"><Icon name={x} /><span><strong>{toolName(x, lang)}</strong><span className="tile-about">{tiles[x].about}</span></span></span>
              <span className="tile-example"><span className="note">{tiles[x].example}</span><strong>{tiles[x].answer}</strong></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="sources-title">
        <h2 id="sources-title">{t('من أين تأتي الأسعار؟', 'Where do the prices come from?')}</h2>
        <div className="card questions">
          <details>
            <summary>{t('في مصر', 'In Egypt')}</summary>
            <p>{t('من لوحة BTC للسبائك والجنيهات، والمصنعية محسوبة من أسعار القطع نفسها.', 'From BTC’s board for ingots and gold pounds. Workmanship is worked out from those same prices.')}</p>
          </details>
          <details>
            <summary>{t('في باقي الدول', 'Everywhere else')}</summary>
            <p>{t('السعر الأمريكي محوّلاً إلى عملتك بسعر الصرف. هو تقدير قبل المصنعية والضريبة.', 'The US gold price converted to your currency. It is an estimate before workmanship and tax.')}</p>
          </details>
        </div>
      </section>

      <section className="section promo-section" aria-labelledby="phone-title">
        <div className="promo">
          <div className="promo-text">
            <h2 id="phone-title">{t('ضعها على هاتفك', 'Keep it on your phone')}</h2>
            <p>{t('تفتح على الحاسبة مباشرة، وتعمل بدون إنترنت بآخر سعر محفوظ.', 'Opens straight to the calculator, and works offline with the last saved price.')}</p>
            <div className="promo-install"><InstallButton /></div>
            <dl className="promo-steps">
              <Line label={t('آيفون', 'iPhone')}>{t('مشاركة، ثم إضافة إلى الشاشة الرئيسية', 'Share, then Add to Home Screen')}</Line>
              <Line label={t('أندرويد', 'Android')}>{t('القائمة، ثم تثبيت التطبيق', 'Menu, then Install app')}</Line>
            </dl>
          </div>
          <div className="phone" aria-hidden="true">
            <p className="phone-title">{toolName('value', lang)}</p>
            <div className="plate"><p className="note">{tiles.value.example}</p><p className="phone-answer">{tiles.value.answer}</p></div>
            <dl>
              <Line label={t('قيمة الذهب', 'Gold value')}><span className="num">{money(value.goldValue)}</span></Line>
              <Line label={t('المصنعية', 'Workmanship')}><span className="num">{money(value.workmanship)}</span></Line>
            </dl>
            <div className="phone-tabs">{TOOLS.map(x => <span key={x}><Icon name={x} /></span>)}</div>
          </div>
        </div>
      </section>
    </div>
  );
}
