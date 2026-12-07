// apps/web/src/components/Game/HistoryModal.tsx
import React from 'react';

interface HistoryItem {
  nodeId: string;
  speaker: string;
  text: string;
}

interface Props {
  history: HistoryItem[];
  onClose: () => void;
}

export default function HistoryModal({ history, onClose }: Props) {
  return (
    <div className="settings-panel" style={{ maxHeight: '80vh', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
        <h3>历史记录</h3>
        <button onClick={onClose} style={{ cursor: 'pointer', background: 'none', border: 'none', color: '#fff' }}>✖</button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', textAlign: 'left', paddingRight: '10px' }}>
        {history.length === 0 ? <p>暂无记录</p> : history.map((h, i) => (
          <div key={i} style={{ marginBottom: '15px', borderBottom: '1px solid #444', paddingBottom: '10px' }}>
            {h.speaker && h.speaker !== '旁白' && <span style={{ color: '#4facfe', fontWeight: 'bold' }}>{h.speaker}：</span>}
            <span style={{ color: '#eee' }}>{h.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}