"use client";
import React from 'react';
import { useGameStore } from '../../../store/useGame2';

export default function Map() {
  const map = useGameStore(s => s.map);
  const selected = useGameStore(s => s.selectedNodeId);
  const moveTo = useGameStore(s => s.moveTo);

  if (!map) return <div>Loading map...</div>;

  return (
    <div>
      {map.floors.map((floor, fi) => (
        <div key={fi} style={{marginBottom: 16}}>
          <h3>{floor.name} ({floor.ageMin}-{floor.ageMax})</h3>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 8}}>
            {floor.grid.map(node => (
              <button key={node.id}
                onClick={() => moveTo(node.id)}
                style={{padding: 8, minHeight: 60, background: selected===node.id? '#ddd':'#fff'}}>
                <div><strong>{node.roomType}</strong></div>
                <div style={{fontSize: 12}}>{node.tags?.join(', ')}</div>
                <div style={{fontSize: 11}}>diff {node.difficulty}</div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
