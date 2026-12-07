// apps/web/src/pages/Editor/index.tsx
import React, { useState, useEffect } from 'react';
import { VNProject, Node, createDefaultProject } from '../../types';
import { StorageManager } from '../../utils/storage';
import { ImageUtils } from '../../utils/image';
import '../../styles/editor.css';

export default function EditorPage() {
  const [project, setProject] = useState<VNProject>(() => StorageManager.loadProject() || createDefaultProject());
  const [currentNodeId, setCurrentNodeId] = useState<string>('node_start');

  const currentNode = project.chapters[0].nodes.find(n => n.nodeId === currentNodeId);

  useEffect(() => { StorageManager.autoSaveProject(project); }, [project]);

  const updateNodeData = (field: string, value: any) => {
    setProject(prev => {
      const newProject = JSON.parse(JSON.stringify(prev));
      const targetNode = newProject.chapters[0].nodes.find((n: Node) => n.nodeId === currentNodeId);
      if (targetNode) {
        if (field === 'backgroundUrl') {
          // @ts-ignore
          targetNode.backgroundUrl = value;
        } else {
          // @ts-ignore
          targetNode.content[field] = value;
        }
      }
      return newProject;
    });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      StorageManager.importProjectJSON(file, (err, data) => {
        if (err) alert('导入失败');
        else {
          setProject(data!);
          setCurrentNodeId(data!.chapters[0].nodes[0].nodeId);
          alert('导入成功！');
        }
      });
    }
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
        <div style={{ display: 'flex', gap: '10px' }}>
          <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} id="import-json" />
          <label htmlFor="import-json" style={{ padding: '6px 12px', background: '#eee', borderRadius: '4px', cursor: 'pointer' }}>导入 JSON</label>
          <button onClick={() => StorageManager.exportProjectJSON(project)}>导出 JSON</button>
        </div>
      </header>

      <main className="editor-main">
        {/* 左侧剧情树 */}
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

        {/* 中间画布 */}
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
              
              {/* 新增：场景背景绑定 */}
              <div className="form-group">
                <label>场景背景 (当前节点覆盖)</label>
                <select className="form-control" onChange={(e) => updateNodeData('backgroundUrl', e.target.value)}>
                  <option value="">默认背景</option>
                  {project.assets.backgrounds.map((bg: any, i: number) => (
                    <option key={i} value={bg.url}>背景 {i + 1}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </section>

        {/* 右侧素材面板 */}
        <aside className="sidebar-right" style={{ width: '300px', background: '#fff', borderLeft: '1px solid #e1e4e8', padding: '15px', overflowY: 'auto' }}>
          <h3>素材库</h3>
          <div style={{ marginTop: '15px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>背景图管理</label>
            <input type="file" accept="image/*" onChange={handleUploadBg} />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
              {project.assets.backgrounds.map((bg: any, i: number) => (
                <img key={i} src={bg.url} alt="bg" style={{ width: '80px', height: '45px', objectFit: 'cover', borderRadius: '4px' }} />
              ))}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}