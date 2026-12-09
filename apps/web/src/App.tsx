// apps/web/src/App.tsx
import React, { useState } from 'react';
import AuthPage from './pages/Auth';
import EditorPage from './pages/Editor';
import PlayerPage from './pages/Player';
import { useLandscapeMode } from './hooks/useLandscapeMode'; // 引入横屏 Hook
import './styles/themes.css';
import './styles/reset.css';

function App() {
  // 启用全局横屏
  useLandscapeMode();
  
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('vn_token'));
  const [mode, setMode] = useState<'editor' | 'player'>('editor');

  if (!isLoggedIn) {
    return <AuthPage onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div data-theme="dark">
      {/* 旋转提示遮罩层 */}
      <div className="landscape-prompt-overlay">
        <div className="landscape-prompt-content">
          <div className="rotate-icon">📱</div>
          <h2>请旋转手机</h2>
          <p>为了获得最佳的沉浸式创作与游玩体验，请将手机横置。</p>
        </div>
      </div>

      <div style={{ position: 'fixed', top: 0, right: 0, zIndex: 9999, padding: '10px' }}>
        <button onClick={() => setMode(mode === 'editor' ? 'player' : 'editor')} style={{ padding: '5px 10px', marginRight: '10px' }}>
          切换至 {mode === 'editor' ? '游玩端' : '编辑器'}
        </button>
        <button onClick={() => { localStorage.removeItem('vn_token'); setIsLoggedIn(false); }} style={{ padding: '5px 10px', background: '#dc3545', color: 'white', border: 'none' }}>
          退出登录
        </button>
      </div>

      {mode === 'editor' ? <EditorPage /> : <PlayerPage />}
    </div>
  );
}

export default App;