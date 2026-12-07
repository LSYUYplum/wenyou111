// apps/web/src/components/Game/GameMenu.tsx
import React from 'react';
import { useGameState } from '../../store/GameStateContext';

interface Props {
  onClose: () => void;
}

export default function GameMenu({ onClose }: Props) {
  const { saveGame, loadGame, rollback } = useGameState();

  return (
    <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h3>游戏菜单</h3>
        <button onClick={onClose} style={{ cursor: 'pointer', background: 'none', border: 'none', color: '#fff' }}>✖</button>
      </div>

      <div className="setting-item">
        <label>存档槽位</label>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => saveGame('1')}>保存到槽 1</button>
          <button onClick={() => loadGame('1')}>读取槽 1</button>
        </div>
      </div>

      <div className="setting-item">
        <label>系统功能</label>
        <button onClick={rollback} style={{ marginRight: '10px' }}>⏪ 进度回溯</button>
      </div>
    </div>
  );
}