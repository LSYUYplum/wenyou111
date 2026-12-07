// apps/web/src/components/Game/SettingsPanel.tsx
import React from 'react';
import { PlayerSettings } from '../../hooks/usePlayerSettings';

interface Props {
  settings: PlayerSettings;
  updateSetting: (key: keyof PlayerSettings, value: any) => void;
  onClose: () => void;
}

export default function SettingsPanel({ settings, updateSetting, onClose }: Props) {
  return (
    <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <h3>系统设置</h3>
        <button onClick={onClose} style={{ cursor: 'pointer', background: 'none', border: 'none', color: '#fff' }}>✖</button>
      </div>

      <div className="setting-item">
        <label>对话框透明度: {Math.round(settings.dialogOpacity * 100)}%</label>
        <input type="range" min="0" max="1" step="0.1" value={settings.dialogOpacity} onChange={(e) => updateSetting('dialogOpacity', parseFloat(e.target.value))} />
      </div>

      <div className="setting-item">
        <label>文字大小: {settings.textSize}px</label>
        <input type="range" min="14" max="24" value={settings.textSize} onChange={(e) => updateSetting('textSize', parseInt(e.target.value))} />
      </div>

      <div className="setting-item">
        <label>阅读速度 (越小越快): {settings.textSpeed}ms</label>
        <input type="range" min="10" max="100" value={settings.textSpeed} onChange={(e) => updateSetting('textSpeed', parseInt(e.target.value))} />
      </div>

      <div className="setting-item">
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <input type="checkbox" checked={settings.isColorBlind} onChange={(e) => updateSetting('isColorBlind', e.target.checked)} />
          色弱/无障碍模式
        </label>
      </div>

      <div className="setting-item">
        <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <input type="checkbox" checked={settings.isImmersive} onChange={(e) => updateSetting('isImmersive', e.target.checked)} />
          全屏沉浸模式 (隐藏UI)
        </label>
      </div>

      {/* 功能56：主题预设切换 */}
      <div className="setting-item">
        <label>UI 主题</label>
        <select 
          className="form-control" 
          style={{ color: '#000' }}
          onChange={(e) => document.documentElement.setAttribute('data-theme', e.target.value)}
        >
          <option value="dark">暗黑模式（默认）</option>
          <option value="light">浅色模式</option>
        </select>
      </div>
    </div>
  );
}