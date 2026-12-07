// apps/web/src/pages/Player/index.tsx
import React, { useState, useEffect } from 'react';
import { VNProject } from '../../types';
import { StorageManager } from '../../utils/storage';
import DialogueBox from '../../components/Game/DialogueBox';
import ChoiceOverlay from '../../components/Game/ChoiceOverlay';
import SettingsPanel from '../../components/Game/SettingsPanel';
import { usePlayerSettings } from '../../hooks/usePlayerSettings';
import '../../styles/game.css';

export default function PlayerPage() {
  const [project] = useState<VNProject | null>(StorageManager.loadProject());
  const [currentNodeId, setCurrentNodeId] = useState<string>('node_start');
  const [isTyping, setIsTyping] = useState(false);
  const [showSettings, setShowSettings] = useState(false); // 功能32：面板收起状态

  const { settings, updateSetting } = usePlayerSettings(); // 获取玩家设置

  const currentNode = project?.chapters[0].nodes.find(n => n.nodeId === currentNodeId);

  const handleNext = () => {
    if (showSettings) return; // 面板打开时，点击屏幕不推进剧情
    if (isTyping) {
      setIsTyping(false);
      return;
    }
    if (currentNode?.nextNodeId) {
      setCurrentNodeId(currentNode.nextNodeId);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') handleNext();
      if (e.code === 'Escape') setShowSettings(prev => !prev); // ESC 呼出面板
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentNode, isTyping, showSettings]);

  if (!project || !currentNode) return <div style={{ color: 'white' }}>没有找到剧情数据，请先在编辑器保存。</div>;

  const shakeClass = currentNode.content.effects.shake ? 'screen-shake' : '';

  return (
    <div className={`game-container ${shakeClass}`} onClick={handleNext}>
      <div className="bg-layer" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1920")' }}></div>

      {/* 功能38：全屏沉浸模式（隐藏设置按钮和对话框外壳，但保留文字） */}
      {!settings.isImmersive && (
        <>
          <DialogueBox 
            content={currentNode.content} 
            nodeOverrideOpacity={currentNode.overrides.dialogOpacity}
            isTyping={isTyping} 
            setIsTyping={setIsTyping} 
            settings={settings}
          />
          {/* 右上角悬浮按钮（呼出设置面板） */}
          <div className="top-right-menu" onClick={(e) => { e.stopPropagation(); setShowSettings(true); }}>
             ⚙️
          </div>
        </>
      )}

      {/* 沉浸模式下，只保留一行极简文字 */}
      {settings.isImmersive && (
        <div className="immersive-text" style={{ fontSize: `${settings.textSize}px` }}>
           {currentNode.content.text}
        </div>
      )}

      {/* 选项面板 */}
      {currentNode.choices.length > 0 && !settings.isImmersive && (
        <ChoiceOverlay 
          choices={currentNode.choices} 
          onSelect={(nextId) => setCurrentNodeId(nextId)} 
        />
      )}

      {/* 功能32：设置面板 */}
      {showSettings && (
        <SettingsPanel 
          settings={settings} 
          updateSetting={updateSetting} 
          onClose={() => setShowSettings(false)} 
        />
      )}
    </div>
  );
}