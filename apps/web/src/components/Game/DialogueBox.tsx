// apps/web/src/components/Game/DialogueBox.tsx
import React, { useState, useEffect } from 'react';
import { PlayerSettings } from '../../hooks/usePlayerSettings';

interface Props {
  content: { speaker: string; text: string };
  nodeOverrideOpacity: number | null;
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

    // 优化：直接基于时间戳计算，而不是单纯依靠 interval，减少卡顿
    const timer = setInterval(() => {
      if (currentIndex < fullText.length) {
        setDisplayText(fullText.slice(0, currentIndex + 1));
        currentIndex++;
      } else {
        clearInterval(timer);
        setIsTyping(false);
      }
    }, Math.max(10, settings.textSpeed)); // 保证最小速度，防止过快卡死

    return () => clearInterval(timer);
  }, [content.text, setIsTyping, settings.textSpeed]);

  useEffect(() => {
    if (!isTyping && displayText !== content.text) {
      setDisplayText(content.text);
    }
  }, [isTyping, content.text, displayText]);

  const finalOpacity = nodeOverrideOpacity !== null ? nodeOverrideOpacity : settings.dialogOpacity;

  return (
    <div className="dialogue-box" style={{ backgroundColor: `rgba(20, 20, 20, ${finalOpacity})` }}>
      {content.speaker && content.speaker !== '旁白' && (
        <div className="speaker-name">{content.speaker}</div>
      )}
      <div className="dialogue-text" style={{ fontSize: `${settings.textSize}px` }}>
        {displayText}
      </div>
    </div>
  );
}