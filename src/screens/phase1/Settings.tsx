import { useRef, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { PinSetup } from '../../components/PinLockScreen';
import { usePin } from '../../context/PinContext';
import {
  downloadExport,
  exportAllData,
  importAllData,
} from '../../data/exportImport';
import type { ExportBundle } from '../../data/types';
import { useScriptureVerses } from '../../hooks/useTodayVerse';

export function Settings() {
  const { pinEnabled, disablePin, lock } = usePin();
  const { verses, updateVerse } = useScriptureVerses();
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [pinToDisable, setPinToDisable] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    const data = await exportAllData();
    downloadExport(data);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    setImportSuccess(false);

    try {
      const text = await file.text();
      const bundle = JSON.parse(text) as ExportBundle;
      await importAllData(bundle);
      setImportSuccess(true);
      window.location.reload();
    } catch {
      setImportError('Could not import file. Check the format.');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-8 animate-gentle-in pb-4">
      <header>
        <p className="text-stone-500 text-sm tracking-wide uppercase mb-1">
          Settings
        </p>
        <h1 className="text-xl text-stone-800 font-medium">Privacy & data</h1>
        <p className="text-stone-400 text-sm mt-1">
          Everything stays on this device.
        </p>
      </header>

      <section className="bg-white rounded-3xl p-6 border border-stone-100 space-y-4">
        <h2 className="text-stone-700 font-medium">PIN lock</h2>
        {showPinSetup ? (
          <PinSetup
            onComplete={() => setShowPinSetup(false)}
            onCancel={() => setShowPinSetup(false)}
          />
        ) : pinEnabled ? (
          <div className="space-y-3">
            <p className="text-stone-500 text-sm">PIN lock is enabled.</p>
            <div className="flex gap-2">
              <input
                type="password"
                inputMode="numeric"
                placeholder="Enter PIN to disable"
                value={pinToDisable}
                onChange={(e) => setPinToDisable(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl border border-stone-200 min-h-[44px]"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={async () => {
                  const ok = await disablePin(pinToDisable);
                  if (ok) setPinToDisable('');
                }}
              >
                Disable
              </Button>
            </div>
            <Button variant="secondary" size="sm" onClick={lock}>
              Lock now
            </Button>
          </div>
        ) : (
          <Button variant="secondary" onClick={() => setShowPinSetup(true)}>
            Enable PIN lock
          </Button>
        )}
      </section>

      <section className="bg-white rounded-3xl p-6 border border-stone-100 space-y-4">
        <h2 className="text-stone-700 font-medium">Backup & restore</h2>
        <p className="text-stone-500 text-sm">
          Export all data as JSON. Import replaces current data.
        </p>
        <div className="flex flex-col gap-3">
          <Button variant="secondary" onClick={handleExport}>
            Export all data
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleImport}
          />
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            Import from JSON
          </Button>
        </div>
        {importError && (
          <p className="text-warm-500 text-sm">{importError}</p>
        )}
        {importSuccess && (
          <p className="text-grace-500 text-sm">Import successful.</p>
        )}
      </section>

      <section className="bg-white rounded-3xl p-6 border border-stone-100 space-y-4">
        <h2 className="text-stone-700 font-medium">Scripture verses</h2>
        <p className="text-stone-500 text-sm">
          Edit the rotation list for today's verse on Home.
        </p>
        <ul className="space-y-4 max-h-64 overflow-y-auto">
          {verses.map((v) => (
            <li key={v.id} className="space-y-1">
              <input
                value={v.ref}
                onChange={(e) => updateVerse({ ...v, ref: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm font-medium"
              />
              <textarea
                value={v.text}
                onChange={(e) => updateVerse({ ...v, text: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm font-serif resize-none"
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="text-stone-400 text-xs space-y-1 pb-8">
        <p>Cornerstone · Phase 1</p>
        <p>No cloud. No accounts. No analytics.</p>
      </section>
    </div>
  );
}
