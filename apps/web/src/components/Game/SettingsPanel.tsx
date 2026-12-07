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
        <button onClick={onClose}>关闭</button>
      </div>

      {/* 功能31：透明度调节 */}
      <div className="setting-item">
        <label>对话框透明度: {settings.dialogOpacity * 100}%</label>
        <input type="range" min="0" max="1" step="0.1" value={settings.dialogOpacity} onChange={(e) => updateSetting('dialogOpacity', parseFloat(e.target.value))} />
      </div>

      {/* 功能36：字号调节 */}
      <div className="setting-item">
        <label>文字大小: {settings.textSize}px</label>
        <input type="range" min="14" max="24" value={settings.textSize} onChange={(e) => updateSetting('textSize', parseInt(e.target.value))} />
      </div>

      {/* 功能36：阅读速度 */}
      <div className="setting-item">
        <label>阅读速度 (越小越快): {settings.textSpeed}ms</label>
        <input type="range" min="10" max="100" value={settings.textSpeed} onChange={(e) => updateSetting('textSpeed', parseInt(e.target.value))} />
      </div>

      {/* 功能37：色弱模式 */}
      <div className="setting-item">
        <label>
          <input type="checkbox" checked={settings.isColorBlind} onChange={(e) => updateSetting('isColorBlind', e.target.checked)} />
          色弱/无障碍模式
        </label>
      </div>

      {/* 功能38：沉浸模式 */}
      <div className="setting-item">
        <label>
          <input type="checkbox" checked={settings.isImmersive} onChange={(e) => updateSetting('isImmersive', e.target.checked)} />
          全屏沉浸模式 (隐藏UI)
        </label>
      </div>

      {/* 其他系统入口占位 */}
      <div style={{ marginTop: '20px', borderTop: '1px solid #444', paddingTop: '10px' }}>
        <button style={{ marginRight: '10px' }}>CG 图鉴</button>
        <button style={{ marginRight: '10px' }}>保存进度</button>
        <button>分享游戏</button>
      </div>
    </div>
  );
}