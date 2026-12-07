// apps/web/src/components/Editor/EndingManager.tsx
import React, { useState } from 'react';
import { VNProject } from '../../types';

interface Props {
  project: VNProject;
  onUpdate: (p: VNProject) => void;
  onClose: () => void;
}

export default function EndingManager({ project, onUpdate, onClose }: Props) {
  // 假设我们在 VNProject 扩展一个 endings 数组
  const endings = (project as any).endings || [];

  const addEnding = () => {
    const name = prompt("输入结局名称（如：真结局）：");
    if (!name) return;
    const newProject = JSON.parse(JSON.stringify(project));
    if (!newProject.endings) newProject.endings = [];
    newProject.endings.push({ id: Date.now().toString(), name, condition: "" });
    onUpdate(newProject);
  };

  return (
    <div className="settings-panel" style={{ width: '500px' }} onClick={(e) => e.stopPropagation()}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
        <h3>结局管理</h3>
        <button onClick={onClose} style={{ cursor: 'pointer', background: 'none', border: 'none', color: '#fff' }}>✖</button>
      </div>
      
      <button onClick={addEnding} style={{ marginBottom: '15px', padding: '5px 10px', cursor: 'pointer' }}>+ 添加新结局</button>
      
      <div style={{ textAlign: 'left' }}>
        {endings.map((e: any) => (
          <div key={e.id} style={{ background: 'rgba(255,255,255,0.1)', padding: '10px', marginBottom: '10px', borderRadius: '4px' }}>
            <div style={{ fontWeight: 'bold' }}>{e.name}</div>
            <input 
              placeholder="达成条件 (如 variable > 50)" 
              value={e.condition} 
              style={{ width: '100%', marginTop: '5px', color: '#000', padding: '4px' }}
              onChange={(ev) => {
                const newProject = JSON.parse(JSON.stringify(project));
                const target = newProject.endings.find((x: any) => x.id === e.id);
                if (target) target.condition = ev.target.value;
                onUpdate(newProject);
              }}
            />
          </div>
        ))}
        {endings.length === 0 && <p style={{ color: '#888' }}>暂无结局配置</p>}
      </div>
    </div>
  );
}