// apps/web/src/App.tsx
import React, { useState } from 'react';
import AuthPage from './pages/Auth';
import EditorPage from './pages/Editor';
import PlayerPage from './pages/Player';
import './styles/themes.css';
import './styles/reset.css';

function App() {
  // 检查是否已经有 token（登录状态）
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('vn_token'));
  const [mode, setMode] = useState<'editor' | 'player'>('editor');

  // 如果未登录，显示登录页
  if (!isLoggedIn) {
    return <AuthPage onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div data-theme="dark">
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