// apps/web/src/hooks/usePlayerSettings.ts
import { useState, useEffect } from 'react';

export interface PlayerSettings {
  dialogOpacity: number; // 功能31：对话框透明度
  textSize: number;      // 功能36：字号
  textSpeed: number;     // 功能36：阅读速度
  isColorBlind: boolean; // 功能37：色弱模式
  isImmersive: boolean;  // 功能38：沉浸模式
}

const DEFAULT_SETTINGS: PlayerSettings = {
  dialogOpacity: 0.8,
  textSize: 18,
  textSpeed: 50,
  isColorBlind: false,
  isImmersive: false,
};

export const usePlayerSettings = () => {
  // 功能32：从本地读取设置
  const [settings, setSettings] = useState<PlayerSettings>(() => {
    const saved = localStorage.getItem('vn_player_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  // 功能32：设置变化时自动保存到本地
  useEffect(() => {
    localStorage.setItem('vn_player_settings', JSON.stringify(settings));
    
    // 功能37：动态应用色弱模式
    if (settings.isColorBlind) {
      document.body.classList.add('theme-colorblind');
    } else {
      document.body.classList.remove('theme-colorblind');
    }
  }, [settings]);

  const updateSetting = (key: keyof PlayerSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return { settings, updateSetting };
};