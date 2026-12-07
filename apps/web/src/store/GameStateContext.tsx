// apps/web/src/store/GameStateContext.tsx
import React, { createContext, useContext, useState } from 'react';
import { VNProject } from '../types';

interface GameState {
  variables: Record<string, any>;
  inventory: string[];
  currentTime: string;
  currentNodeId: string;
  history: string[];
}

interface GameContextType {
  state: GameState;
  updateVariable: (key: string, value: any) => void;
  changeTime: (newTime: string) => void;
  setNodeId: (id: string) => void;
  saveGame: (slotId: string) => void;
  loadGame: (slotId: string) => void;
  rollback: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

export const GameStateProvider = ({ children, project }: { children: React.ReactNode, project: VNProject | null }) => {
  const [state, setState] = useState<GameState>(() => {
    // 默认从项目里读取初始变量
    const initialVars: Record<string, any> = {};
    project?.variables.forEach(v => {
      initialVars[v.name] = v.initialValue;
    });

    return {
      variables: initialVars,
      inventory: [],
      currentTime: '第1天 上午',
      currentNodeId: 'node_start',
      history: [],
    };
  });

  const updateVariable = (key: string, value: any) => {
    setState(prev => ({ ...prev, variables: { ...prev.variables, [key]: value } }));
  };

  const changeTime = (newTime: string) => {
    setState(prev => ({ ...prev, currentTime: newTime }));
  };

  const setNodeId = (id: string) => {
    setState(prev => ({ ...prev, history: [...prev.history, prev.currentNodeId], currentNodeId: id }));
  };

  const rollback = () => {
    if (state.history.length > 0) {
      const prevNode = state.history[state.history.length - 1];
      setState(prev => ({ ...prev, currentNodeId: prevNode, history: prev.history.slice(0, -1) }));
    }
  };

  const saveGame = (slotId: string) => {
    const saveData = { ...state, timestamp: Date.now() };
    localStorage.setItem(`vn_save_${slotId}`, JSON.stringify(saveData));
    alert(`已保存至存档位 ${slotId}`);
  };

  const loadGame = (slotId: string) => {
    const data = localStorage.getItem(`vn_save_${slotId}`);
    if (data) {
      setState(JSON.parse(data));
      alert(`已读取存档位 ${slotId}`);
    }
  };

  return (
    <GameContext.Provider value={{ state, updateVariable, changeTime, setNodeId, saveGame, loadGame, rollback }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGameState = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGameState 必须在 GameStateProvider 内使用');
  return context;
};