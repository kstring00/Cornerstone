import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { HelplineLink } from '../../components/layout/HelplineLink';
import { db } from '../../data/db';

export function SlipRecovery() {
  const navigate = useNavigate();
  const [learned, setLearned] = useState('');
  const [saving, setSaving] = useState(false);

  const handleDone = async () => {
    setSaving(true);
    const openEvents = await db.urgeEvents
      .where('outcome')
      .equals('slipped')
      .reverse()
      .limit(1)
      .toArray();

    if (learned.trim() && openEvents[0]) {
      const note = `[Slip reflection] ${learned.trim()}`;
      await db.urgeEvents.update(openEvents[0].id, {
        obedienceNext10: openEvents[0].obedienceNext10 + (openEvents[0].obedienceNext10 ? ' · ' : '') + note,
      });
    }

    setSaving(false);
    navigate('/');
  };

  return (
    <div className="min-h-dvh bg-grace-50 flex flex-col animate-gentle-in">
      <div className="flex-1 max-w-lg mx-auto px-6 py-12 flex flex-col justify-center space-y-8">
        <div className="space-y-4 text-center">
          <p className="text-grace-400 text-sm tracking-wide uppercase">
            Grace, not condemnation
          </p>
          <h1 className="font-serif text-2xl text-stone-700 leading-relaxed">
            There is now no condemnation for those who are in Christ Jesus.
          </h1>
          <p className="text-stone-500 text-sm">Romans 8:1</p>
        </div>

        <div className="bg-white/70 rounded-3xl p-6 space-y-3">
          <p className="text-stone-600 leading-relaxed">
            This moment is data, not a verdict. The loop doesn't get to close
            here. You are still held. You are still loved. Tomorrow's container
            is waiting.
          </p>
        </div>

        <div className="space-y-3">
          <label
            htmlFor="learned"
            className="block text-stone-600 text-sm"
          >
            What did you learn? (optional)
          </label>
          <textarea
            id="learned"
            value={learned}
            onChange={(e) => setLearned(e.target.value)}
            rows={3}
            placeholder="One gentle observation…"
            className="w-full px-4 py-3 rounded-2xl border border-grace-200 bg-white text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-grace-300 resize-none"
          />
        </div>

        <Button
          variant="gentle"
          size="lg"
          className="w-full"
          disabled={saving}
          onClick={handleDone}
        >
          Return home
        </Button>

        <p className="text-center text-stone-400 text-xs pt-4">
          Need support? <HelplineLink />
        </p>
      </div>
    </div>
  );
}
