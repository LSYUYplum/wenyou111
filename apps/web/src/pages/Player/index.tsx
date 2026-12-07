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
  
  // 音乐播放引用
  const audioRef = useRef<HTMLAudioElement>(null);

  const { state, setNodeId, updateVariable } = useGameState(); // 获取 updateVariable
  const { settings, updateSetting } = usePlayerSettings();

  const currentNode = project?.chapters[0].nodes.find(n => n.nodeId === state.currentNodeId);

  // 记录历史 + 执行节点进入时的逻辑（变量增减）
  useEffect(() => {
    if (currentNode) {
      // 记录历史
      setHistoryLogs(prev => {
        if (prev.length > 0 && prev[prev.length - 1].nodeId === currentNode.nodeId) return prev;
        return [...prev, { nodeId: currentNode.nodeId, speaker: currentNode.content.speaker, text: currentNode.content.text }];
      });

      // 执行变量变更 (例如 "理智值:-5")
      // @ts-ignore (假设我们在 Node 类型里加了 variableChange)
      const varChangeStr = currentNode.variableChange;
      if (varChangeStr) {
        const [key, valStr] = varChangeStr.split(':');
        const val = parseInt(valStr);
        if (key && !isNaN(val)) {
          const currentVal = state.variables[key] || 0;
          updateVariable(key, currentVal + val);
        }
      }

      // 处理 BGM
      // @ts-ignore
      const bgmUrl = currentNode.bgmUrl;
      if (bgmUrl && audioRef.current) {
        if (audioRef.current.src !== bgmUrl) {
          audioRef.current.src = bgmUrl;
          audioRef.current.play().catch(() => console.log('浏览器阻止了自动播放'));
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  // 功能3、7：安全地过滤不满足条件的选项
  const visibleChoices = currentNode.choices.filter(choice => {
    if (!choice.condition) return true;
    try {
      // 使用 Function 构造器替代 eval，相对安全地解析条件
      const conditionFunc = new Function('vars', `with(vars) { return ${choice.condition}; }`);
      return conditionFunc(state.variables);
    } catch (e) {
      console.warn('条件解析失败:', choice.condition);
      return true; // 解析失败默认显示
    }
  });

  return (
    <div className={`game-container ${shakeClass}`} onClick={handleNext}>
      {/* 音乐播放器 */}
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

      {/* 这里使用过滤后的 visibleChoices */}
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