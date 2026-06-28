import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { PinLockScreen } from './components/PinLockScreen';
import { usePin } from './context/PinContext';
import { getSettings } from './data/db';
import { useEffect, useState } from 'react';
import { DailyContainerScreen } from './screens/phase1/DailyContainer';
import { FoundationStone } from './screens/phase1/FoundationStone';
import { ImpulseCapture } from './screens/phase1/ImpulseCapture';
import { Settings } from './screens/phase1/Settings';
import { SlipRecovery } from './screens/phase1/SlipRecovery';
import { VictoryForm, VictoryLog } from './screens/phase1/VictoryLog';
import { CostLedgerScreen } from './screens/phase2/CostLedger';
import { DelayProtocol } from './screens/phase2/DelayProtocol';
import { WeaponsScreen } from './screens/phase2/WeaponsScreen';
import { ForkScreen } from './screens/phase3/ForkScreen';
import { FrictionLayerScreen } from './screens/phase3/FrictionLayer';
import { PartnerViewExit, PartnerViewScreen } from './screens/phase3/PartnerView';
import { TerrainMapScreen } from './screens/phase3/TerrainMap';
import { AboutScreen } from './screens/v1/About';
import { Onboarding } from './screens/v1/Onboarding';

function AppRoutes() {
  const { isLocked, pinEnabled, isReady } = usePin();
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  useEffect(() => {
    if (isReady) {
      getSettings().then((s) => setOnboardingDone(s.onboardingComplete ?? false));
    }
  }, [isReady]);

  if (!isReady || onboardingDone === null) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-stone-50">
        <p className="text-stone-400">Loading…</p>
      </div>
    );
  }

  if (pinEnabled && isLocked) {
    return <PinLockScreen />;
  }

  if (!onboardingDone) {
    return (
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<FoundationStone />} />
        <Route path="container" element={<DailyContainerScreen />} />
        <Route path="victories" element={<VictoryLog />} />
        <Route path="settings" element={<Settings />} />
        <Route path="ledger" element={<CostLedgerScreen />} />
        <Route path="weapons" element={<WeaponsScreen />} />
        <Route path="terrain" element={<TerrainMapScreen />} />
        <Route path="friction" element={<FrictionLayerScreen />} />
        <Route path="fork" element={<ForkScreen />} />
        <Route path="about" element={<AboutScreen />} />
      </Route>

      <Route path="impulse" element={<ImpulseCapture />} />
      <Route path="slip" element={<SlipRecovery />} />
      <Route path="hold/:urgeId" element={<DelayProtocol />} />
      <Route path="victories/new" element={<VictoryForm />} />
      <Route
        path="partner-view"
        element={
          <>
            <PartnerViewScreen />
            <PartnerViewExit />
          </>
        }
      />
      <Route path="onboarding" element={<Onboarding />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
