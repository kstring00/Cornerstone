/** Phase 2 — Recheck-In 5-min protocol */
export function RecheckInStub() {
  return (
    <PhaseStub
      phase={2}
      name="Recheck-In"
      description="5-minute recheck protocol after an urge subsides."
    />
  );
}

function PhaseStub({
  phase,
  name,
  description,
}: {
  phase: number;
  name: string;
  description: string;
}) {
  return (
    <div className="py-16 text-center space-y-3 animate-gentle-in">
      <p className="text-stone-400 text-sm">Phase {phase}</p>
      <h1 className="text-xl text-stone-700">{name}</h1>
      <p className="text-stone-500 text-sm max-w-xs mx-auto">{description}</p>
      <p className="text-stone-300 text-xs">Coming in a future phase</p>
    </div>
  );
}

export function DelayProtocolStub() {
  return (
    <PhaseStub
      phase={2}
      name="Delay Protocol"
      description="Structured delay before acting on an urge."
    />
  );
}

export function TerrainMapStub() {
  return (
    <PhaseStub
      phase={3}
      name="Terrain Map"
      description="Map environments by ease of access and urge frequency."
    />
  );
}

export function FrictionLayerStub() {
  return (
    <PhaseStub
      phase={3}
      name="Friction Layer"
      description="Dashboard of environmental friction points."
    />
  );
}

export function ForkSimulatorStub() {
  return (
    <PhaseStub
      phase={6}
      name="Fork / Two-Roads"
      description="Simulate the god-road vs shadow-road fork."
    />
  );
}

export function ArsenalStub() {
  return (
    <PhaseStub
      phase={4}
      name="Arsenal"
      description="Weapons library with auto-promotion of what works."
    />
  );
}

export function ParetoEngineStub() {
  return (
    <PhaseStub
      phase={4}
      name="Pareto Engine"
      description="Identify the vital few patterns driving outcomes."
    />
  );
}

export function LoopDissectionStub() {
  return (
    <PhaseStub
      phase={5}
      name="Loop Dissection"
      description="Visual breakdown of the urge-shame loop."
    />
  );
}

export function SelfAuthoringStub() {
  return (
    <PhaseStub
      phase={6}
      name="Self-Authoring"
      description="Long-horizon vision entries on god-road vs shadow-road."
    />
  );
}
