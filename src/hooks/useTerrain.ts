import { useCallback, useEffect, useState } from 'react';
import { db, getTerrainWithFrequency } from '../data/db';
import type { TerrainNode } from '../data/types';

export type TerrainWithRisk = TerrainNode & {
  urgeFrequency: number;
  riskScore: number;
};

export function useTerrain() {
  const [terrain, setTerrain] = useState<TerrainWithRisk[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await getTerrainWithFrequency();
    setTerrain(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addNode = async (name: string, easeOfAccess: number) => {
    await db.terrainNodes.add({
      id: crypto.randomUUID(),
      name: name.trim(),
      easeOfAccess,
    });
    await refresh();
  };

  const updateNode = async (node: TerrainNode) => {
    await db.terrainNodes.put(node);
    await refresh();
  };

  const removeNode = async (id: string) => {
    await db.terrainNodes.delete(id);
    await refresh();
  };

  return { terrain, loading, addNode, updateNode, removeNode, refresh };
}

export function useTerrainList() {
  const [nodes, setNodes] = useState<TerrainNode[]>([]);

  useEffect(() => {
    db.terrainNodes.toArray().then(setNodes);
  }, []);

  return nodes;
}
