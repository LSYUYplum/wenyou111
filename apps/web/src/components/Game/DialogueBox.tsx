// apps/web/src/components/Game/DialogueBox.tsx
import React, { useState, useEffect } from 'react';

interface Props {
  content: { speaker: string; text: string };
  isTyping: boolean;
  setIsTyping: (v: boolean) => void;
}

export default function DialogueBox({ content, isTyping, setIsTyping }: Props) {
  const [displayText, setDisplayText] = useState('');

  // 功能18：打字机逻辑
  useEffect(() => {
    setDisplayText('');
    setIsTyping(true);
    let currentIndex = 0;
    const fullText = content.text;

    const timer = setInterval(() => {
      if (currentIndex < fullText.length) {
        setDisplayText(fullText.slice(0, currentIndex + 1));
        currentIndex++;
      } else {
        clearInterval(timer);
        setIsTyping(false);
      }
    }, 50); // 50ms 打一个字

    return () => clearInterval(timer);
  }, [content.text, setIsTyping]);

  // 监听外部点击，如果正在打字则瞬间全显
  useEffect(() => {
    if (!isTyping && displayText !== content.text) {
      setDisplayText(content.text);
    }
  }, [isTyping, content.text, displayText]);

  return (
    <div className="dialogue-box">
      {/* 功能21：说话人渲染 */}
      {content.speaker && content.speaker !== '旁白' && (
        <div className="speaker-name">{content.speaker}</div>
      )}
      
      {/* 文字区域 */}
      <div className="dialogue-text">
        {displayText}
      </div>
    </div>
  );
}