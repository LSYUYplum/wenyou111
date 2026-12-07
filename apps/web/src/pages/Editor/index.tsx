// apps/web/src/pages/Editor/index.tsx
import React, { useState, useEffect } from 'react';
import { VNProject, Node, createDefaultProject } from '../../types';
import { StorageManager } from '../../utils/storage';
import '../../styles/editor.css';

export default function EditorPage() {
  const [project, setProject] = useState<VNProject>(() => StorageManager.loadProject() || createDefaultProject());
  const [currentNodeId, setCurrentNodeId] = useState<string>('node_start');
  const [historyStack, setHistoryStack] = useState<VNProject[]>([]); // 功能11：撤销栈

  const currentNode = project.chapters[0].nodes.find(n => n.nodeId === currentNodeId);

  // 功能12：自动保存
  useEffect(() => {
    StorageManager.autoSaveProject(project);
  }, [project]);

  // 辅助函数：带历史记录的更新
  const updateProject = (updater: (draft: VNProject) => void) => {
    setHistoryStack(prev => [...prev, project]); // 存入历史
    const newProject = JSON.parse(JSON.stringify(project));
    updater(newProject);
    setProject(newProject);
  };

  // 功能11：撤销
  const handleUndo = () => {
    if (historyStack.length > 0) {
      const previous = historyStack[historyStack.length - 1];
      setProject(previous);
      setHistoryStack(prev => prev.slice(0, -1));
    }
  };

  // 功能14：剧本一键导入切分
  const handleImportScript = () => {
    const text = prompt("请输入剧本内容，换行将自动切分为独立节点：");
    if (!text) return;
    updateProject(draft => {
      const lines = text.split('\n').filter(l => l.trim());
      lines.forEach(line => {
        draft.chapters[0].nodes.push({
          nodeId: `node_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          type: 'dialogue',
          content: { speaker: '旁白', avatar: null, text: line.trim(), isRichText: false, effects: { shake: false, filter: null } },
          nextNodeId: null, choices: [], overrides: { dialogOpacity: null }
        });
      });
    });
  };

  return (
    <div className="editor-layout">
      <header className="editor-header">
        <div style={{ fontWeight: 'bold' }}>文游工坊 <span style={{fontSize:'12px', color:'#999'}}>系统一</span></div>
        <div>
          <button onClick={handleUndo} disabled={historyStack.length === 0}>撤销</button>
          <button onClick={handleImportScript}>导入剧本切分</button>
        </div>
      </header>

      <main className="editor-main">
        {/* 功能1：左侧剧情树 */}
        <aside className="sidebar-left">
          <h3>第一章</h3>
          {project.chapters[0].nodes.map(node => (
            <div key={node.nodeId} className={`node-item ${node.nodeId === currentNodeId ? 'active' : ''}`} onClick={() => setCurrentNodeId(node.nodeId)}>
              {node.content.text.substring(0, 8) || '空节点'}
            </div>
          ))}
          <button onClick={() => {
            const id = `node_${Date.now()}`;
            updateProject(d => { d.chapters[0].nodes.push({ nodeId: id, type: 'dialogue', content: { speaker: '旁白', avatar: null, text: '', isRichText: false, effects: { shake: false, filter: null } }, nextNodeId: null, choices: [], overrides: { dialogOpacity: null } }); });
            setCurrentNodeId(id);
          }}>+ 新建节点</button>
        </aside>

        {/* 功能2-8：中间画布配置 */}
        <section className="canvas-area">
          {currentNode && (
            <div>
              {/* 功能2：基础文本 */}
              <div className="form-group">
                <label>文本内容</label>
                <textarea className="form-control" value={currentNode.content.text} onChange={(e) => {
                  updateProject(d => {
                    const n = d.chapters[0].nodes.find(x => x.nodeId === currentNodeId);
                    if (n) n.content.text = e.target.value;
                  });
                }} />
              </div>

              {/* 功能3：条件跳转 */}
              <div className="form-group">
                <label>下一步跳转</label>
                <select className="form-control" value={currentNode.nextNodeId || ''} onChange={(e) => {
                  updateProject(d => {
                    const n = d.chapters[0].nodes.find(x => x.nodeId === currentNodeId);
                    if (n) n.nextNodeId = e.target.value;
                  });
                }}>
                  <option value="">无</option>
                  {project.chapters[0].nodes.map(n => <option key={n.nodeId} value={n.nodeId}>{n.nodeId}</option>)}
                </select>
              </div>

              {/* 功能6、7：选项系统 */}
              <div className="form-group">
                <label>选项分支（功能6、7）</label>
                {currentNode.choices.map((c, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '5px', marginBottom: '5px' }}>
                    <input className="form-control" placeholder="选项文案" value={c.text} onChange={(e) => {
                      updateProject(d => {
                        const n = d.chapters[0].nodes.find(x => x.nodeId === currentNodeId);
                        if (n) n.choices[idx].text = e.target.value;
                      });
                    }} />
                    <input className="form-control" placeholder="条件(如 v_1>50)" value={c.condition || ''} onChange={(e) => {
                      updateProject(d => {
                        const n = d.chapters[0].nodes.find(x => x.nodeId === currentNodeId);
                        if (n) n.choices[idx].condition = e.target.value;
                      });
                    }} />
                  </div>
                ))}
                <button onClick={() => {
                  updateProject(d => {
                    const n = d.chapters[0].nodes.find(x => x.nodeId === currentNodeId);
                    if (n) n.choices.push({ text: '新选项', nextNodeId: '', condition: '' });
                  });
                }}>+ 添加选项</button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}