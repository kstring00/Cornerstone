import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { StrengthSlider } from '../../components/ui/StrengthSlider';
import { useTerrain } from '../../hooks/useTerrain';

function riskLabel(score: number): { text: string; className: string } {
  if (score >= 12) return { text: 'Build a wall here', className: 'bg-warm-200 text-warm-500' };
  if (score >= 6) return { text: 'Worth attention', className: 'bg-stone-200 text-stone-600' };
  return { text: 'Lower priority', className: 'bg-grace-100 text-grace-500' };
}

export function TerrainMapScreen() {
  const { terrain, loading, addNode, updateNode, removeNode } = useTerrain();
  const [newName, setNewName] = useState('');
  const [newEase, setNewEase] = useState(3);
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="space-y-8 animate-gentle-in pb-4">
      <header>
        <p className="text-stone-500 text-sm tracking-wide uppercase mb-1">
          Terrain Map
        </p>
        <h1 className="text-xl text-stone-800 font-medium">
          Where to build a wall
        </h1>
        <p className="text-stone-500 text-sm mt-1">
          Constructive, not shaming — ease of access × how often urges appear here.
        </p>
      </header>

      {loading ? (
        <p className="text-stone-400">Loading…</p>
      ) : terrain.length === 0 ? (
        <p className="text-stone-400 text-sm text-center py-8">
          Add your first environment below.
        </p>
      ) : (
        <ul className="space-y-3">
          {terrain.map((node) => {
            const risk = riskLabel(node.riskScore);
            return (
              <li
                key={node.id}
                className="bg-white rounded-2xl p-4 border border-stone-100 space-y-3"
              >
                <div className="flex justify-between items-start gap-2">
                  {editingId === node.id ? (
                    <input
                      autoFocus
                      value={node.name}
                      onChange={(e) =>
                        updateNode({ ...node, name: e.target.value })
                      }
                      onBlur={() => setEditingId(null)}
                      className="flex-1 px-3 py-2 rounded-xl border border-stone-200 min-h-[44px]"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingId(node.id)}
                      className="text-stone-800 font-medium text-left"
                    >
                      {node.name}
                    </button>
                  )}
                  <span
                    className={`text-xs px-2 py-1 rounded-full shrink-0 ${risk.className}`}
                  >
                    {risk.text}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-stone-500">
                    <span>Ease of access: {node.easeOfAccess}/5</span>
                    <span>{node.urgeFrequency} urges logged</span>
                  </div>
                  <StrengthSlider
                    value={node.easeOfAccess}
                    onChange={(v) => updateNode({ ...node, easeOfAccess: v })}
                    label="Ease of access"
                    lowLabel="Hard"
                    highLabel="Easy"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeNode(node.id)}
                  className="text-stone-300 text-sm hover:text-stone-500"
                >
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <section className="bg-stone-100/80 rounded-3xl p-5 space-y-3">
        <h2 className="text-stone-700 font-medium text-sm">Add environment</h2>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="e.g. Late night alone"
          className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white min-h-[48px]"
        />
        <StrengthSlider
          value={newEase}
          onChange={setNewEase}
          label="Ease of access"
          lowLabel="Hard"
          highLabel="Easy"
        />
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => {
            if (newName.trim()) {
              addNode(newName, newEase);
              setNewName('');
              setNewEase(3);
            }
          }}
        >
          Add environment
        </Button>
      </section>

      <Link to="/friction" className="text-stone-500 text-sm block text-center">
        High-risk terrain? Add friction barriers →
      </Link>
      <Link to="/settings" className="text-stone-400 text-sm">
        ← Back to settings
      </Link>
    </div>
  );
}
