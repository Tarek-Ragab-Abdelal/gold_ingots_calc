import type { Language } from '@/lib/types';

interface Props {
  language: Language;
  /** The calculator page shows the support links; the info pages keep it short. */
  compact?: boolean;
}

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

export default function AppFooter({ language, compact }: Readonly<Props>) {
  const ar = language === 'ar';

  return (
    <footer className="footer">
      <div className="footer-inner">
        <p className="footer-disclaimer">
          {ar
            ? 'الأسعار للاسترشاد فقط. تأكد من السعر لدى التاجر قبل الشراء أو البيع.'
            : 'Prices are for reference. Confirm with your dealer before you buy or sell.'}
        </p>

        <nav className="footer-links" aria-label={ar ? 'روابط' : 'Links'}>
          {compact && <a href="/">{ar ? 'الحاسبة' : 'Calculator'}</a>}
          <a href="/guide">{ar ? 'الدليل' : 'Guide'}</a>
          <a href="/about">{ar ? 'عن المطور' : 'About'}</a>
          {!compact && (
            <>
              <a href="https://www.buymeacoffee.com/tarekragab" {...ext}>Buy Me a Coffee</a>
              <a href="https://www.ko-fi.com/tarekragab" {...ext}>Ko-fi</a>
              <a href="https://www.linkedin.com/in/tarek-ragab/" {...ext}>LinkedIn</a>
              <a href="https://www.upwork.com/freelancers/~01f068ac7a77a08223" {...ext}>Upwork</a>
              <a href="https://github.com/Tarek-Ragab-Abdelal" {...ext}>GitHub</a>
            </>
          )}
        </nav>

        <p className="footer-credit">
          {ar ? 'صنعها ' : 'Made by '}
          <a href="https://tarekragab.com" {...ext}>{ar ? 'طارق رجب' : 'Tarek Ragab'}</a>
          {!compact && (ar ? '. إن كانت مفيدة لك، يمكنك دعمها.' : '. If it helps you, you can support it above.')}
        </p>
      </div>
    </footer>
  );
}
