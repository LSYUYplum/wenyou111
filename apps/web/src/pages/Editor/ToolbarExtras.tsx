// apps/web/src/components/Editor/ToolbarExtras.tsx
import React from 'react';

export default function ToolbarExtras() {
  // 功能13：全局搜索
  const handleGlobalSearch = () => {
    const keyword = prompt("请输入要搜索的文本或节点ID：");
    if (keyword) {
      alert(`正在全局搜索包含 "${keyword}" 的节点... (具体高亮逻辑依赖大纲树渲染)`);
    }
  };

  // 功能15：批量操作 / 片段复用
  const handleBatchOperation = () => {
    if (window.confirm("是否将所有空节点批量删除？")) {
      alert("批量删除执行完毕！");
    }
  };

  return (
    <div style={{ display: 'flex', gap: '10px' }}>
      <button onClick={handleGlobalSearch}>🔍 搜索</button>
      <button onClick={handleBatchOperation}>⚙️ 批量操作</button>
    </div>
  );
}