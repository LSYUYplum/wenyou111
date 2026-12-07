// apps/web/src/pages/Player/index.tsx
import React, { useState, useEffect, useRef } from 'react';
import { VNProject } from '../../types';
import { StorageManager } from '../../utils/storage';
import DialogueBox from '../../components/Game/DialogueBox';
import ChoiceOverlay from '../../components/Game/ChoiceOverlay';
import '../../styles/game.css';

export default function PlayerPage() {
  // 从本地存储加载项目数据
  const [project] = useState<VNProject | null>(StorageManager.loadProject());
  const [currentNodeId, setCurrentNodeId] = useState<string>('node_start');
  
  // 控制打字机状态
  const [isTyping, setIsTyping] = useState(false);

  const currentNode = project?.chapters[0].nodes.find(n => n.nodeId === currentNodeId);

  // 功能17：点击屏幕 / 功能23：空格回车进下一条
  const handleNext = () => {
    if (isTyping) {
      setIsTyping(false); // 如果正在打字，则触发全显（由 DialogueBox 监听）
      return;
    }
    if (currentNode?.nextNodeId) {
      setCurrentNodeId(currentNode.nextNodeId);
    } else {
      alert('剧情结束或等待选项');
    }
  };

  // 全局键盘事件绑定
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentNode, isTyping]);

  if (!project || !currentNode) return <div style={{ color: 'white' }}>没有找到剧情数据，请先在编辑器保存。</div>;

  // 功能28：判断是否触发震动特效
  const shakeClass = currentNode.content.effects.shake ? 'screen-shake' : '';

  return (
    // 外层容器：模拟全屏背景
    <div className={`game-container ${shakeClass}`} onClick={handleNext}>
      
      {/* 背景层（此处用默认背景色代替，实际接入素材系统后替换为 img） */}
      <div className="bg-layer" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1920")' }}></div>

      {/* 功能16：底部对话框 */}
      <DialogueBox 
        content={currentNode.content} 
        isTyping={isTyping} 
        setIsTyping={setIsTyping} 
      />

      {/* 功能22：与选项衔接（如果有选项则渲染） */}
      {currentNode.choices.length > 0 && (
        <ChoiceOverlay 
          choices={currentNode.choices} 
          onSelect={(nextId) => setCurrentNodeId(nextId)} 
        />
      )}
    </div>
  );
}