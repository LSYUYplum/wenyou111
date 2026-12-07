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
  const [activePanel, setActivePanel] = useState<'none' | 'settings' | 'menu' | 'history' | 'collection'>('none');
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

      const varChangeStr = currentNode.variableChange;
      if (varChangeStr) {
        const [key, valStr] = varChangeStr.split(':');
        const val = parseInt(valStr);
        if (key && !isNaN(val)) {
          const currentVal = state.variables[key] || (project?.variables.find(v => v.name === key)?.initialValue || 0);
          updateVariable(key, currentVal + val);
        }
      }

      const bgmUrl = currentNode.bgmUrl;
      if (bgmUrl && audioRef.current) {
        if (audioRef.current.src !== bgmUrl) {
          audioRef.current.src = bgmUrl;
          audioRef.current.play().catch(() => console.log('浏览器阻止了自动播放'));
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

  const visibleChoices = currentNode.choices.filter(choice => {
    if (!choice.condition) return true;
    try {
      const conditionFunc = new Function('vars', `with(vars) { return ${choice.condition}; }`);
      // 合并初始变量和当前变量进行判断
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

      {visibleChoices.length > 0 && !settings.isImmersive && (
        <ChoiceOverlay choices={visibleChoices} onSelect={setNodeId} />
      )}

      {activePanel === 'settings' && <SettingsPanel settings={settings} updateSetting={updateSetting} onClose={() => setActivePanel('none')} />}
      {activePanel === 'menu' && <GameMenu onClose={() => setActivePanel('none')} />}
      {activePanel === 'history' && <HistoryModal history={historyLogs} onClose={() => setActivePanel('none')} />}
      {activePanel === 'collection' && <CollectionModal onClose={() => setActivePanel('none')} />}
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