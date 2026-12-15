'use client';

import { useInstall } from '@/hooks/useInstall';
import { useApp } from './AppProvider';
import { Icon } from './icons';
import { Sheet } from './ui';

/** "Add to home screen": one tap where the browser allows it, two steps where it doesn't. */
export function InstallButton() {
  const { t } = useApp();
  const { install, steps, close } = useInstall();
  return (
    <>
      <button type="button" className="dark-button" onClick={install}><Icon name="plus" />{t('أضفها إلى الشاشة الرئيسية', 'Add to home screen')}</button>
      <Sheet open={steps !== null} onClose={close} title={steps === 'apple' ? t('خطوتان على آيفون', 'Two taps on iPhone') : t('خطوتان من متصفحك', 'Two taps in your browser')}>
        <ol className="install-steps">
          {steps === 'apple' ? (
            <>
              <li><span><Icon name="ios" /></span>{t('اضغط زر المشاركة في سفاري', 'Tap Share in Safari')}</li>
              <li><span><Icon name="plus" /></span>{t('اختر إضافة إلى الشاشة الرئيسية', 'Choose Add to Home Screen')}</li>
            </>
          ) : (
            <>
              <li><span><Icon name="menu" /></span>{t('افتح قائمة المتصفح', 'Open the browser menu')}</li>
              <li><span><Icon name="plus" /></span>{t('اختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية', 'Choose Install app or Add to Home screen')}</li>
            </>
          )}
        </ol>
        <button type="button" className="dark-button" onClick={close}>{t('تمام', 'Got it')}</button>
      </Sheet>
    </>
  );
}

export function InstallCard() {
  return (
    <div className="card install-card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/logo-96.png" width={44} height={44} alt="" />
      <InstallButton />
    </div>
  );
}
