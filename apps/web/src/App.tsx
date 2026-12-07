// apps/web/src/App.tsx
import React, { useState } from 'react';
import EditorPage from './pages/Editor';
import PlayerPage from './pages/Player';
import './styles/themes.css'; // 补全：引入全局主题
import './styles/reset.css';  // 建议你新建一个reset.css清空默认边距

function App() {
  const [mode, setMode] = useState<'editor' | 'player'>('editor');

  return (
    <div data-theme="dark"> {/* 默认全局主题 */}
      {/* 临时切换按钮，后期可替换为 React Router */}
      <div style={{ position: 'fixed', top: 0, right: 0, zIndex: 9999 }}>
        <button onClick={() => setMode(mode === 'editor' ? 'player' : 'editor')} style={{ padding: '5px 10px' }}>
          切换至 {mode === 'editor' ? '游玩端' : '编辑器'}
        </button>
      </div>

      {mode === 'editor' ? <EditorPage /> : <PlayerPage />}
    </div>
  );
}

export default App;