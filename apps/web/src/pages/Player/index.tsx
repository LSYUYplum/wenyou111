// apps/web/src/pages/Player/index.tsx
import React, { useState, useEffect, useRef } from 'react';
import { VNProject } from '../../types';
import { StorageManager } from '../../utils/storage';
import DialogueBox from '../../components/Game/DialogueBox';
import ChoiceOverlay from '../../components/Game/ChoiceOverlay';
import SettingsPanel from '../../components/Game/SettingsPanel';
import HUD from '../../components/Game/HUD';
import GameMenu from '../../components/Game/GameMenu';
import HistoryModal from '../../components/Game/HistoryModal';
import CollectionModal from '../../components/Game/CollectionModal';
import { usePlayerSettings } from '../../hooks/usePlayerSettings';
import { GameStateProvider, useGameState } from '../../store/GameStateContext';
import '../../styles/game.css';

function GameContent() {
  const [project] = useState<VNProject | null>(StorageManager.loadProject());
  const [isTyping, setIsTyping] = useState(false);
  const [activePanel, setActivePanel] = useState<'none' | 'settings' | 'menu' | 'history' | 'collection' | 'ending'>('none');
  const [historyLogs, setHistoryLogs] = useState<{nodeId: string, speaker: string, text: string}[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);

  const { state, setNodeId, updateVariable } = useGameState();
  const { settings, updateSetting } = usePlayerSettings();

  const currentNode = project?.chapters[0].nodes.find(n => n.nodeId === state.currentNodeId);

  useEffect(() => {
    if (currentNode) {
      setHistoryLogs(prev => {
        if (prev.length > 0 && prev[prev.length - 1].nodeId === currentNode.nodeId) return prev;
        return [...prev, { nodeId: currentNode.nodeId, speaker: currentNode.content.speaker, text: currentNode.content.text }];
      });

      // 变量增减逻辑
      const varChangeStr = currentNode.variableChange;
      if (varChangeStr) {
        const [key, valStr] = varChangeStr.split(':');
        const val = parseInt(valStr);
        if (key && !isNaN(val)) {
          const currentVal = state.variables[key] || (project?.variables.find(v => v.name === key)?.initialValue || 0);
          updateVariable(key, currentVal + val);
        }
      }

      // 音乐播放逻辑（保持当前音乐，除非本节点指定了新 BGM）
      if (currentNode.bgmUrl && audioRef.current) {
        if (audioRef.current.src !== currentNode.bgmUrl) {
          audioRef.current.src = currentNode.bgmUrl;
          audioRef.current.play().catch(() => {});
        }
      }
    }
  }, [currentNode]);

  const handleNext = () => {
    if (activePanel !== 'none') return;
    if (isTyping) {
      setIsTyping(false);
      return;
    }
    if (currentNode?.nextNodeId) {
      setNodeId(currentNode.nextNodeId);
    } else {
      // 既没有下一节点，也没有选项，判定为走到死胡同，触发结局面板
      if (currentNode?.choices.length === 0) {
        setActivePanel('ending');
      }
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') handleNext();
      if (e.code === 'Escape') setActivePanel(activePanel === 'none' ? 'settings' : 'none');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentNode, isTyping, activePanel]);

  if (!project || !currentNode) return <div style={{ color: 'white' }}>没有找到剧情数据，请先在编辑器保存。</div>;

  const currentBg = currentNode.backgroundUrl || project.assets.backgrounds[0]?.url || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1920';
  const shakeClass = currentNode.content.effects.shake ? 'screen-shake' : '';

  // 过滤并渲染满足条件的选项
  const visibleChoices = currentNode.choices.filter(choice => {
    if (!choice.condition) return true;
    try {
      const conditionFunc = new Function('vars', `with(vars) { return ${choice.condition}; }`);
      const combinedVars = { ...project.variables.reduce((acc, v) => ({ ...acc, [v.name]: v.initialValue }), {}), ...state.variables };
      return conditionFunc(combinedVars);
    } catch (e) {
      return true; 
    }
  });

  return (
    <div className={`game-container ${shakeClass}`} onClick={handleNext}>
      <audio ref={audioRef} loop hidden />
      <div className="bg-layer" style={{ backgroundImage: `url("${currentBg}")` }}></div>
      <HUD />

      {!settings.isImmersive && (
        <>
          <DialogueBox 
            content={currentNode.content} 
            nodeOverrideOpacity={currentNode.overrides.dialogOpacity}
            isTyping={isTyping} 
            setIsTyping={setIsTyping} 
            settings={settings}
          />
          <div className="top-right-menu" style={{ display: 'flex', gap: '15px' }}>
            <span onClick={(e) => { e.stopPropagation(); setActivePanel('history'); }}>📜</span>
            <span onClick={(e) => { e.stopPropagation(); setActivePanel('collection'); }}>🏆</span>
            <span onClick={(e) => { e.stopPropagation(); setActivePanel('menu'); }}>📁</span>
            <span onClick={(e) => { e.stopPropagation(); setActivePanel('settings'); }}>⚙️</span>
          </div>
        </>
      )}

      {settings.isImmersive && (
        <div className="immersive-text" style={{ fontSize: `${settings.textSize}px` }}>
           {currentNode.content.text}
        </div>
      )}

      {/* 这里的 onSelect 直接调用 setNodeId，实现选项跳转闭环 */}
      {visibleChoices.length > 0 && !settings.isImmersive && (
        <ChoiceOverlay choices={visibleChoices} onSelect={(nextId) => { if(nextId) setNodeId(nextId); }} />
      )}

      {activePanel === 'settings' && <SettingsPanel settings={settings} updateSetting={updateSetting} onClose={() => setActivePanel('none')} />}
      {activePanel === 'menu' && <GameMenu onClose={() => setActivePanel('none')} />}
      {activePanel === 'history' && <HistoryModal history={historyLogs} onClose={() => setActivePanel('none')} />}
      {activePanel === 'collection' && <CollectionModal onClose={() => setActivePanel('none')} />}
      
      {/* 新增：走到终点显示结算面板 */}
      {activePanel === 'ending' && (
        <div className="settings-panel" style={{ textAlign: 'center', width: '400px' }}>
          <h2>🎉 剧情结束</h2>
          <p style={{ margin: '20px 0', color: '#aaa' }}>你已经看完了当前所有可用剧情。</p>
          <button onClick={() => window.location.reload()} style={{ padding: '10px 20px', cursor: 'pointer', marginTop: '10px' }}>重新开始</button>
        </div>
      )}
    </div>
  );
}

export default function PlayerPage() {
  const [project] = useState<VNProject | null>(StorageManager.loadProject());
  return (
    <GameStateProvider project={project}>
      <GameContent />
    </GameStateProvider>
  );
}