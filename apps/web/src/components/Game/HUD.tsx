// apps/web/src/components/Game/HUD.tsx
import React from 'react';
import { useGameState } from '../../store/GameStateContext';
import { StorageManager } from '../../utils/storage';

export default function HUD() {
  const { state } = useGameState();
  const project = StorageManager.loadProject();
  const displayVariables: Record<string, any> = {};
  
  project?.variables.forEach(v => { displayVariables[v.name] = v.initialValue; });
  Object.assign(displayVariables, state.variables);

  return (
    <div className="hud-container">
      <div className="hud-item time">📅 {state.currentTime}</div>
      <div className="hud-item stats">
        {Object.entries(displayVariables).map(([key, val]) => (
          <div key={key}>💖 {key}: {val}</div>
        ))}
        {Object.keys(displayVariables).length === 0 && <span style={{opacity: 0.5}}>暂无属性</span>}
      </div>
    </div>
  );
}