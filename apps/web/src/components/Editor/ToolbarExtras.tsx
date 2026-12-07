// apps/web/src/components/Editor/ToolbarExtras.tsx
import React from 'react';
import { VNProject } from '../../types';

interface Props {
  project: VNProject;
  onSelectNode: (id: string) => void;
  onUpdateProject: (p: VNProject) => void;
}

export default function ToolbarExtras({ project, onSelectNode, onUpdateProject }: Props) {
  // 功能13：全局搜索
  const handleSearch = () => {
    const kw = prompt("输入要搜索的文本：");
    if (!kw) return;
    const found = project.chapters[0].nodes.find(n => n.content.text.includes(kw));
    if (found) {
      onSelectNode(found.nodeId);
      alert("已定位到该节点！");
    } else {
      alert("未找到包含该文本的节点。");
    }
  };

  // 功能15：批量操作（示例：一键清除空节点）
  const handleBatchClear = () => {
    if (!window.confirm("确定要批量删除所有【空节点】吗？")) return;
    const newProject = JSON.parse(JSON.stringify(project));
    newProject.chapters[0].nodes = newProject.chapters[0].nodes.filter((n: any) => n.content.text.trim() !== '');
    onUpdateProject(newProject);
    alert("批量清理完成！");
  };

  return (
    <div style={{ display: 'flex', gap: '10px' }}>
      <button onClick={handleSearch} style={{ padding: '6px 12px', cursor: 'pointer' }}>🔍 搜索</button>
      <button onClick={handleBatchClear} style={{ padding: '6px 12px', cursor: 'pointer' }}>🗑️ 清理空节点</button>
    </div>
  );
}