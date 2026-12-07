// apps/web/src/components/Game/ChoiceOverlay.tsx
import React from 'react';
import { Choice } from '../../types';

interface Props {
  choices: Choice[];
  onSelect: (nextNodeId: string) => void;
}

export default function ChoiceOverlay({ choices, onSelect }: Props) {
  return (
    <div className="choice-overlay" onClick={(e) => e.stopPropagation()}>
      {choices.map((choice, index) => (
        <button 
          key={index} 
          className="choice-btn"
          onClick={() => {
            if (choice.nextNodeId) onSelect(choice.nextNodeId);
          }}
        >
          {choice.text}
        </button>
      ))}
    </div>
  );
}