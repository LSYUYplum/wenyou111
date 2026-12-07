// apps/web/src/store/GameStateContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { VNProject } from '../types';

interface GameState {
  variables: Record<string, any>; // 变量字典，如 { affection: 50, money: 100 }
  inventory: string[];            // 背包道具
  currentTime: string;            // 游戏内时间
  currentNodeId: string;          // 当前节点
  history: string[];              // 进度回溯栈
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

const defaultState: GameState = {
  variables: {},
  inventory: [],
  currentTime: '第1天 上午',
  currentNodeId: 'node_start',
  history: [],
};

const GameContext = createContext<GameContextType | null>(null);

export const GameStateProvider = ({ children, project }: { children: React.ReactNode, project: VNProject | null }) => {
  const [state, setState] = useState<GameState>(() => {
    // 功能45：多周目继承（如果本地有上周目数据，则读取初始变量）
    const inherited = localStorage.getItem('vn_inherited_vars');
    return { ...defaultState, variables: inherited ? JSON.parse(inherited) : {} };
  });

  // 功能5：更新变量
  const updateVariable = (key: string, value: any) => {
    setState(prev => ({ ...prev, variables: { ...prev.variables, [key]: value } }));
  };

  // 功能42：时间推进
  const changeTime = (newTime: string) => {
    setState(prev => ({ ...prev, currentTime: newTime }));
  };

  // 节点跳转并记录历史（功能49）
  const setNodeId = (id: string) => {
    setState(prev => ({ ...prev, history: [...prev.history, prev.currentNodeId], currentNodeId: id }));
  };

  // 功能49：进度回溯
  const rollback = () => {
    if (state.history.length > 0) {
      const prevNode = state.history[state.history.length - 1];
      setState(prev => ({ ...prev, currentNodeId: prevNode, history: prev.history.slice(0, -1) }));
    }
  };

  // 功能47、48：存档与读档
  const saveGame = (slotId: string) => {
    const saveData = { ...state, timestamp: Date.now() };
    localStorage.setItem(`vn_save_${slotId}`, JSON.stringify(saveData));
    alert(`已保存至存档位 ${slotId}`);
  };

  const loadGame = (slotId: string) => {
    const data = localStorage.getItem(`vn_save_${slotId}`);
    if (data) {
      const parsed = JSON.parse(data);
      setState(parsed);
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