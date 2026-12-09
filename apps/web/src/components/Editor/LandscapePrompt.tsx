// apps/web/src/components/Editor/LandscapePrompt.tsx
import React, { useState, useEffect } from 'react';

export default function LandscapePrompt() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // 检查是否是首次进入编辑器
    const hasSeen = localStorage.getItem('vn_editor_landscape_prompt');
    if (!hasSeen) {
      setShow(true);
    }
  }, []);

  const handleClose = () => {
    localStorage.setItem('vn_editor_landscape_prompt', 'true');
    setShow(false);
  };

  if (!show) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 99999,
      display: 'flex', justifyContent: 'center', alignItems: 'center'
    }}>
      <div style={{
        background: '#fff', padding: '30px', borderRadius: '12px',
        maxWidth: '400px', textAlign: 'center', position: 'relative',
        boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
      }}>
        <button 
          onClick={handleClose}
          style={{
            position: 'absolute', top: '10px', right: '15px',
            background: 'none', border: 'none', fontSize: '20px',
            cursor: 'pointer', color: '#888'
          }}
        >✖</button>
        <h2 style={{ marginTop: 0, color: '#333' }}>💡 创作提示</h2>
        <p style={{ color: '#666', lineHeight: '1.6', fontSize: '15px' }}>
          推荐使用 PC 端浏览器（Chrome / Edge）打开编辑器。<br/>
          如果是手机端，请将手机<b>横屏</b>使用以获得最佳体验。
        </p>
      </div>
    </div>
  );
}