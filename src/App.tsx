import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { PinLockScreen } from './components/PinLockScreen';
import { usePin } from './context/PinContext';
import {
  ArsenalStub,
  ForkSimulatorStub,
  FrictionLayerStub,
  LoopDissectionStub,
  ParetoEngineStub,
  RecheckInStub,
  SelfAuthoringStub,
  TerrainMapStub,
} from './screens/future/PhaseStubs';
import { DailyContainerScreen } from './screens/phase1/DailyContainer';
import { FoundationStone } from './screens/phase1/FoundationStone';
import { ImpulseCapture } from './screens/phase1/ImpulseCapture';
import { Settings } from './screens/phase1/Settings';
import { SlipRecovery } from './screens/phase1/SlipRecovery';
import { VictoryForm, VictoryLog } from './screens/phase1/VictoryLog';
import { CostLedgerScreen } from './screens/phase2/CostLedger';
import { DelayProtocol } from './screens/phase2/DelayProtocol';
import { WeaponsScreen } from './screens/phase2/WeaponsScreen';

function AppRoutes() {
  const { isLocked, pinEnabled, isReady } = usePin();

  if (!isReady) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-stone-50">
        <p className="text-stone-400">Loading…</p>
      </div>
    );
  }

  if (pinEnabled && isLocked) {
    return <PinLockScreen />;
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
      </Route>

      {/* Phase 1 + 2 — full-screen flows (no tab bar) */}
      <Route path="impulse" element={<ImpulseCapture />} />
      <Route path="slip" element={<SlipRecovery />} />
      <Route path="hold/:urgeId" element={<DelayProtocol />} />
      <Route path="victories/new" element={<VictoryForm />} />

      {/* Phase 3–6 stubs (Recheck-In + Delay are implemented; stubs remain for reference) */}
      <Route path="future/recheck-in" element={<RecheckInStub />} />
      <Route path="future/terrain" element={<TerrainMapStub />} />
      <Route path="future/friction" element={<FrictionLayerStub />} />
      <Route path="future/fork" element={<ForkSimulatorStub />} />
      <Route path="future/arsenal" element={<ArsenalStub />} />
      <Route path="future/pareto" element={<ParetoEngineStub />} />
      <Route path="future/loop" element={<LoopDissectionStub />} />
      <Route path="future/vision" element={<SelfAuthoringStub />} />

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
