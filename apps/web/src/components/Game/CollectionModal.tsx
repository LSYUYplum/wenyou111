// apps/web/src/components/Game/CollectionModal.tsx
import React, { useState } from 'react';

interface Props {
  onClose: () => void;
}

export default function CollectionModal({ onClose }: Props) {
  const [tab, setTab] = useState<'cg' | 'achievement'>('cg');

  return (
    <div className="settings-panel" style={{ width: '600px', height: '400px', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
        <h3>收集要素</h3>
        <button onClick={onClose} style={{ cursor: 'pointer', background: 'none', border: 'none', color: '#fff' }}>✖</button>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button onClick={() => setTab('cg')} style={{ padding: '5px 15px', background: tab === 'cg' ? '#4facfe' : '#333', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>CG 图鉴</button>
        <button onClick={() => setTab('achievement')} style={{ padding: '5px 15px', background: tab === 'achievement' ? '#4facfe' : '#333', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>成就列表</button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', background: 'rgba(0,0,0,0.3)', padding: '15px', borderRadius: '8px' }}>
        {tab === 'cg' && (
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ width: '120px', height: '80px', background: '#555', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>未解锁</div>
            <div style={{ width: '120px', height: '80px', background: '#555', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>未解锁</div>
          </div>
        )}
        {tab === 'achievement' && (
          <div style={{ textAlign: 'left' }}>
            <p>🏆 初出茅庐：完成第一章</p>
            <p style={{ color: '#666' }}>🔒 未知成就</p>
          </div>
        )}
      </div>
    </div>
  );
}