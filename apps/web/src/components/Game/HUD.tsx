// apps/web/src/components/Game/HUD.tsx
import React from 'react';
import { useGameState } from '../../store/GameStateContext';

export default function HUD() {
  const { state } = useGameState();

  return (
    <div className="hud-container">
      {/* 功能42：时间展示 */}
      <div className="hud-item time">
        📅 {state.currentTime}
      </div>
      
      {/* 功能44：变量/好感度展示 */}
      <div className="hud-item stats">
        {Object.entries(state.variables).map(([key, val]) => (
          <div key={key}>💖 {key}: {val}</div>
        ))}
        {Object.keys(state.variables).length === 0 && <span style={{opacity: 0.5}}>暂无属性</span>}
      </div>
    </div>
  );
}