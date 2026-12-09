// apps/web/src/pages/Editor/index.tsx
import React, { useState, useEffect, useRef } from 'react';
import { VNProject, Node, createDefaultProject } from '../../types';
import { StorageManager } from '../../utils/storage';
import { ImageUtils } from '../../utils/image';
import ToolbarExtras from '../../components/Editor/ToolbarExtras';
import EndingManager from '../../components/Editor/EndingManager';
import LandscapePrompt from '../../components/Editor/LandscapePrompt'; // 引入横屏提示弹窗
import '../../styles/editor.css';

export default function EditorPage() {
  const [project, setProject] = useState<VNProject>(() => StorageManager.loadProject() || createDefaultProject());
  const [currentNodeId, setCurrentNodeId] = useState<string>('node_start');
  const [showEndingModal, setShowEndingModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentNode = project.chapters[0].nodes.find(n => n.nodeId === currentNodeId);

  useEffect(() => { StorageManager.autoSaveProject(project); }, [project]);

  const handleManualSave = () => {
    StorageManager.autoSaveProject(project);
    alert('✅ 项目已手动保存到本地！');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      StorageManager.importProjectJSON(file, (err, data) => {
        if (err) alert('导入失败，文件格式错误');
        else {
          setProject(data!);
          setCurrentNodeId(data!.chapters[0].nodes[0].nodeId);
          alert('导入成功！');
        }
      });
    }
  };

  const updateNodeData = (field: string, value: any) => {
    setProject(prev => {
      const newProject = JSON.parse(JSON.stringify(prev));
      const targetNode = newProject.chapters[0].nodes.find((n: Node) => n.nodeId === currentNodeId);
      if (targetNode) {
        if (field === 'backgroundUrl' || field === 'variableChange' || field === 'bgmUrl') {
          // @ts-ignore
          targetNode[field] = value;
        } else if (field === 'choices') {
          targetNode.choices = value;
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
      {/* 渲染横屏提示弹窗 */}
      <LandscapePrompt />

      <header className="editor-header">
        <div style={{ fontWeight: 'bold' }}>文游工坊</div>
        
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', overflowX: 'auto', paddingBottom: '5px', flex: 1, marginLeft: '20px' }}>
          <ToolbarExtras project={project} onSelectNode={setCurrentNodeId} onUpdateProject={setProject} />
          
          <button onClick={() => setShowEndingModal(true)} style={{ padding: '6px 12px', cursor: 'pointer', whiteSpace: 'nowrap' }}>🏁 结局管理</button>
          
          <input type="file" accept=".json" onChange={handleImportJSON} style={{ display: 'none' }} ref={fileInputRef} />
          <button onClick={() => fileInputRef.current?.click()} style={{ padding: '6px 12px', cursor: 'pointer', whiteSpace: 'nowrap' }}>导入 JSON</button>
          
          <button onClick={() => StorageManager.exportProjectJSON(project)} style={{ padding: '6px 12px', cursor: 'pointer', whiteSpace: 'nowrap' }}>导出 JSON</button>
          
          <button onClick={handleManualSave} style={{ padding: '6px 12px', cursor: 'pointer', background: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', whiteSpace: 'nowrap' }}>
            💾 保存
          </button>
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
              
              <div className="form-group">
                <label>下一步跳转 (直接相连)</label>
                <select className="form-control" value={currentNode.nextNodeId || ''} onChange={(e) => {
                  setProject(prev => {
                    const newProject = JSON.parse(JSON.stringify(prev));
                    const target = newProject.chapters[0].nodes.find((n: Node) => n.nodeId === currentNodeId);
                    if (target) target.nextNodeId = e.target.value || null;
                    return newProject;
                  });
                }}>
                  <option value="">【结束本段/等待选项/触发结局】</option>
                  {project.chapters[0].nodes.map(n => (
                    <option key={n.nodeId} value={n.nodeId}>跳转到: {n.content.text ? n.content.text.substring(0, 8) + '...' : '空节点'}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>变量调整 (格式: 变量名:数值)</label>
                <input className="form-control" placeholder="例如：理智值:-5" value={currentNode.variableChange || ''} onChange={(e) => updateNodeData('variableChange', e.target.value)} />
              </div>

              <div className="form-group">
                <label>背景音乐 (BGM)</label>
                <select className="form-control" value={currentNode.bgmUrl || ''} onChange={(e) => updateNodeData('bgmUrl', e.target.value)}>
                  <option value="">保持当前/无</option>
                  {project.assets.bgms.map((bgm: any, i: number) => (
                    <option key={i} value={bgm.url}>{bgm.name || `音乐 ${i + 1}`}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>场景背景</label>
                <select className="form-control" value={currentNode.backgroundUrl || ''} onChange={(e) => updateNodeData('backgroundUrl', e.target.value)}>
                  <option value="">默认背景</option>
                  {project.assets.backgrounds.map((bg: any, i: number) => (
                    <option key={i} value={bg.url}>背景 {i + 1}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>选项分支系统</label>
                {currentNode.choices.map((c, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '5px', marginBottom: '10px', paddingBottom: '10px', borderBottom: '1px dashed #ccc' }}>
                    <input className="form-control" placeholder="选项文案" value={c.text} onChange={(e) => {
                      const newC = [...currentNode.choices]; newC[idx].text = e.target.value; updateNodeData('choices', newC);
                    }} />
                    <input className="form-control" placeholder="条件(如 理智值>50)" value={c.condition || ''} onChange={(e) => {
                      const newC = [...currentNode.choices]; newC[idx].condition = e.target.value; updateNodeData('choices', newC);
                    }} />
                    <select className="form-control" value={c.nextNodeId || ''} onChange={(e) => {
                      const newC = [...currentNode.choices]; newC[idx].nextNodeId = e.target.value; updateNodeData('choices', newC);
                    }}>
                      <option value="">选择跳转目标...</option>
                      {project.chapters[0].nodes.map(n => (
                        <option key={n.nodeId} value={n.nodeId}>{n.nodeId}</option>
                      ))}
                    </select>
                  </div>
                ))}
                <button onClick={() => updateNodeData('choices', [...currentNode.choices, { text: '新选项', nextNodeId: '', condition: '' }])} style={{ marginTop: '10px', cursor: 'pointer' }}>+ 添加选项</button>
              </div>
            </div>
          )}
        </section>

        <aside className="sidebar-right">
          <h3>素材库</h3>
          <div style={{ marginBottom: '20px', paddingBottom: '15px', borderBottom: '1px solid #eee' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>上传背景</label>
            <input type="file" accept="image/*" onChange={handleUploadBg} />
          </div>
          <div style={{ marginBottom: '20px', paddingBottom: '15px', borderBottom: '1px solid #eee' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>上传 BGM</label>
            <input type="file" accept="audio/*" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) {
                // 防闪退优化：限制音频大小 5MB
                if (file.size > 5 * 1024 * 1024) {
                  alert("音频文件过大，请不要超过 5MB！否则会导致浏览器卡死或闪退。");
                  e.target.value = ''; 
                  return;
                }
                try {
                  const reader = new FileReader();
                  reader.onload = (ev) => {
                    setProject(prev => {
                      const newProject = JSON.parse(JSON.stringify(prev));
                      newProject.assets.bgms.push({ name: file.name, url: ev.target?.result });
                      return newProject;
                    });
                  };
                  reader.readAsDataURL(file);
                } catch (err) {
                  alert("读取音频失败，请重试");
                }
              }
            }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>全局变量系统</label>
            <button onClick={() => {
              const varName = prompt("请输入变量名称（如：理智值）：");
              if (varName) {
                setProject(prev => {
                  const newProject = JSON.parse(JSON.stringify(prev));
                  newProject.variables.push({ id: `v_${Date.now()}`, name: varName, type: 'number', initialValue: 100 });
                  return newProject;
                });
              }
            }} style={{ padding: '4px 8px', cursor: 'pointer', marginBottom: '10px' }}>+ 新建变量</button>
          </div>
        </aside>
      </main>
      {showEndingModal && <EndingManager project={project} onUpdate={setProject} onClose={() => setShowEndingModal(false)} />}
    </div>
  );
}