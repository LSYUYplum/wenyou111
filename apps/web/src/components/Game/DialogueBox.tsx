// apps/web/src/components/Game/DialogueBox.tsx
import React, { useState, useEffect } from 'react';
import { PlayerSettings } from '../../hooks/usePlayerSettings';

interface Props {
  content: { speaker: string; text: string };
  nodeOverrideOpacity: number | null; // 功能34：节点覆盖透明度
  isTyping: boolean;
  setIsTyping: (v: boolean) => void;
  settings: PlayerSettings;
}

export default function DialogueBox({ content, nodeOverrideOpacity, isTyping, setIsTyping, settings }: Props) {
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    setDisplayText('');
    setIsTyping(true);
    let currentIndex = 0;
    const fullText = content.text;

    // 功能36：应用玩家设置的速度
    const timer = setInterval(() => {
      if (currentIndex < fullText.length) {
        setDisplayText(fullText.slice(0, currentIndex + 1));
        currentIndex++;
      } else {
        clearInterval(timer);
        setIsTyping(false);
      }
    }, settings.textSpeed);

    return () => clearInterval(timer);
  }, [content.text, setIsTyping, settings.textSpeed]);

  useEffect(() => {
    if (!isTyping && displayText !== content.text) {
      setDisplayText(content.text);
    }
  }, [isTyping, content.text, displayText]);

  // 功能33/34：优先使用节点透明度覆盖，否则用玩家设置
  const finalOpacity = nodeOverrideOpacity !== null ? nodeOverrideOpacity : settings.dialogOpacity;

  return (
    <div className="dialogue-box" style={{ backgroundColor: `rgba(20, 20, 20, ${finalOpacity})` }}>
      {content.speaker && content.speaker !== '旁白' && (
        <div className="speaker-name">{content.speaker}</div>
      )}
      {/* 功能36：实时应用字号 */}
      <div className="dialogue-text" style={{ fontSize: `${settings.textSize}px` }}>
        {displayText}
      </div>
    </div>
  );
}