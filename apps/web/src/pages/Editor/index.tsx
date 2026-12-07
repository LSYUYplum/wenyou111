// apps/web/src/pages/Editor/index.tsx
import React, { useState, useEffect } from 'react';
import { VNProject, Node, createDefaultProject } from '../../types';
import { StorageManager } from '../../utils/storage';
import { ImageUtils } from '../../utils/image';
import ToolbarExtras from '../../components/Editor/ToolbarExtras';
import EndingManager from '../../components/Editor/EndingManager';
import '../../styles/editor.css';

export default function EditorPage() {
  const [project, setProject] = useState<VNProject>(() => StorageManager.loadProject() || createDefaultProject());
  const [currentNodeId, setCurrentNodeId] = useState<string>('node_start');
  const [showEndingModal, setShowEndingModal] = useState(false);

  const currentNode = project.chapters[0].nodes.find(n => n.nodeId === currentNodeId);

  useEffect(() => { StorageManager.autoSaveProject(project); }, [project]);

  const updateNodeData = (field: string, value: any) => {
    setProject(prev => {
      const newProject = JSON.parse(JSON.stringify(prev));
      const targetNode = newProject.chapters[0].nodes.find((n: Node) => n.nodeId === currentNodeId);
      if (targetNode) {
        if (field === 'backgroundUrl' || field === 'variableChange' || field === 'bgmUrl') {
          // @ts-ignore
          targetNode[field] = value;
        } else {
          targetNode.content = { ...targetNode.content, [field]: value };
        }
      }
      return newProject;
    });
  };

  const handleUploadBg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const base64 = await ImageUtils.compressAndEncode(file);
      setProject(prev => {
        const newProject = JSON.parse(JSON.stringify(prev));
        newProject.assets.backgrounds.push({ id: `bg_${Date.now()}`, url: base64 });
        return newProject;
      });
    }
  };

  return (
    <div className="editor-layout">
      <header className="editor-header">
        <div style={{ fontWeight: 'bold' }}>文游工坊</div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <ToolbarExtras project={project} onSelectNode={setCurrentNodeId} onUpdateProject={setProject} />
          <button onClick={() => setShowEndingModal(true)} style={{ padding: '6px 12px', cursor: 'pointer' }}>🏁 结局管理</button>
          <button onClick={() => StorageManager.exportProjectJSON(project)} style={{ padding: '6px 12px', cursor: 'pointer' }}>导出 JSON</button>
        </div>
      </header>

      <main className="editor-main">
        <aside className="sidebar-left">
          <h3>第一章</h3>
          {project.chapters[0].nodes.map(node => (
            <div key={node.nodeId} className={`node-item ${node.nodeId === currentNodeId ? 'active' : ''}`} onClick={() => setCurrentNodeId(node.nodeId)}>
              {node.content.text.substring(0, 8) || '空节点'}
            </div>
          ))}
          <button onClick={() => {
            const id = `node_${Date.now()}`;
            setProject(prev => {
              const newProject = JSON.parse(JSON.stringify(prev));
              newProject.chapters[0].nodes.push({ nodeId: id, type: 'dialogue', content: { speaker: '旁白', avatar: null, text: '', isRichText: false, effects: { shake: false, filter: null } }, nextNodeId: null, choices: [], overrides: { dialogOpacity: null } });
              return newProject;
            });
            setCurrentNodeId(id);
          }}>+ 新建节点</button>
        </aside>

        <section className="canvas-area">
          {currentNode && (
            <div>
              <div className="form-group">
                <label>说话人</label>
                <input className="form-control" value={currentNode.content.speaker} onChange={(e) => updateNodeData('speaker', e.target.value)} />
              </div>
              
              <div className="form-group">
                <label>文本内容</label>
                <textarea className="form-control" value={currentNode.content.text} onChange={(e) => updateNodeData('text', e.target.value)} />
              </div>

              {/* 新增：变量增减控制 */}
              <div className="form-group">
                <label>变量调整 (格式: 变量名:数值，如 理智值:-5)</label>
                <input 
                  className="form-control" 
                  placeholder="例如：理智值:-5，好感度:+10"
                  value={currentNode.variableChange || ''}
                  onChange={(e) => updateNodeData('variableChange', e.target.value)} 
                />
              </div>

              {/* 新增：BGM 选择 */}
              <div className="form-group">
                <label>背景音乐 (BGM)</label>
                <select 
                  className="form-control" 
                  value={currentNode.bgmUrl || ''}
                  onChange={(e) => updateNodeData('bgmUrl', e.target.value)}
                >
                  <option value="">无/保持当前</option>
                  {project.assets.bgms.map((bgm: any, i: number) => (
                    <option key={i} value={bgm.url}>{bgm.name || `音乐 ${i + 1}`}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>场景背景 (当前节点覆盖)</label>
                <select 
                  className="form-control" 
                  value={currentNode.backgroundUrl || ''}
                  onChange={(e) => updateNodeData('backgroundUrl', e.target.value)}
                >
                  <option value="">默认背景</option>
                  {project.assets.backgrounds.map((bg: any, i: number) => (
                    <option key={i} value={bg.url}>背景 {i + 1}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </section>

        <aside className="sidebar-right" style={{ width: '250px', background: '#fff', borderLeft: '1px solid #e1e4e8', padding: '15px', overflowY: 'auto' }}>
          <h3>素材库</h3>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>上传背景</label>
            <input type="file" accept="image/*" onChange={handleUploadBg} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {project.assets.backgrounds.map((bg: any, i: number) => (
              <img key={i} src={bg.url} alt="bg" style={{ width: '80px', height: '45px', objectFit: 'cover', borderRadius: '4px' }} />
            ))}
          </div>
        </aside>
      </main>

      {showEndingModal && (
        <EndingManager project={project} onUpdate={setProject} onClose={() => setShowEndingModal(false)} />
      )}
    </div>
  );
}