import { Link } from 'react-router-dom';
import { WHAT_IT_IS_NOT } from '../../content/whyCornerstone';

export function HelplineLink({ className = '' }: { className?: string }) {
  return (
    <a
      href={`tel:${WHAT_IT_IS_NOT.helpline.replace(/[^\d]/g, '')}`}
      className={`text-grace-500 text-sm underline underline-offset-2 ${className}`}
    >
      {WHAT_IT_IS_NOT.helpline}
    </a>
  );
}

export function HelplineFooter() {
  return (
    <div className="text-center py-3 border-t border-stone-100 mt-4">
      <p className="text-stone-400 text-xs mb-1">Need help now?</p>
      <HelplineLink />
    </div>
  );
}

export function HelplineBanner() {
  return (
    <Link
      to="/about#crisis"
      className="block text-center py-2 px-4 bg-grace-50 text-grace-500 text-xs border-b border-grace-100"
    >
      Crisis resources &amp; {WHAT_IT_IS_NOT.helpline}
    </Link>
  );
}
