import { Link } from 'react-router-dom';
import {
  ABOUT_SECTIONS,
  WHAT_IT_IS_NOT,
} from '../../content/whyCornerstone';
import { HelplineLink } from '../../components/layout/HelplineLink';

export function AboutScreen() {
  return (
    <div className="space-y-8 animate-gentle-in pb-8">
      <header>
        <p className="text-stone-500 text-sm tracking-wide uppercase mb-1">
          About
        </p>
        <h1 className="text-xl text-stone-800 font-medium">Cornerstone</h1>
        <p className="text-stone-400 text-sm">v1.0 · Private · On-device</p>
      </header>

      {ABOUT_SECTIONS.map((section) => (
        <section
          key={section.title}
          className="bg-white rounded-3xl p-6 border border-stone-100 space-y-3"
        >
          <h2 className="text-stone-700 font-medium">{section.title}</h2>
          <p className="text-stone-600 text-sm leading-relaxed whitespace-pre-line">
            {section.body}
          </p>
        </section>
      ))}

      <section
        id="crisis"
        className="bg-stone-100/80 rounded-3xl p-6 border border-stone-200 space-y-4"
      >
        <h2 className="text-stone-800 font-medium">{WHAT_IT_IS_NOT.title}</h2>
        <ul className="space-y-2">
          {WHAT_IT_IS_NOT.items.map((item) => (
            <li key={item} className="text-stone-600 text-sm flex gap-2">
              <span className="text-stone-400">·</span>
              {item}
            </li>
          ))}
        </ul>
        <div className="pt-4 border-t border-stone-200 space-y-2">
          <p className="text-stone-700 font-medium">Problem gambling helpline</p>
          <HelplineLink className="text-lg" />
          <p className="text-stone-500 text-sm">{WHAT_IT_IS_NOT.helplineNote}</p>
          <p className="text-stone-600 text-sm pt-2">{WHAT_IT_IS_NOT.crisis}</p>
        </div>
      </section>

      <Link to="/settings" className="text-stone-400 text-sm">
        ← Back to settings
      </Link>
    </div>
  );
}
