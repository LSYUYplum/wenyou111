import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/auth';

export default function Workspace() {
  const [works, setWorks] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const { user, logout } = useAuthStore();

  useEffect(() => {
    const allWorks = JSON.parse(localStorage.getItem('mock_works') || '[]');
    const myWorks = allWorks.filter((w: any) => w.author_id === user?.id);
    setWorks(myWorks);
  }, [user]);

  const createWork = () => {
    if (!title) return alert('请输入作品名');
    const allWorks = JSON.parse(localStorage.getItem('mock_works') || '[]');
    const newWork = { 
      id: Date.now().toString(), 
      title, 
      author_id: user?.id,
      content: "这里是你写的剧情内容..." // 假装这是你写的剧情数据
    };
    allWorks.push(newWork);
    localStorage.setItem('mock_works', JSON.stringify(allWorks));
    setWorks(allWorks.filter((w: any) => w.author_id === user?.id));
    setTitle('');
  };

  // 新增：导出作品功能
  const exportWork = (work: any) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(work));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${work.title}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: 'var(--primary)' }}>我的作品</h2>
        <div>
          <span style={{ marginRight: '15px', fontSize: '14px' }}>{user?.nickname}</span>
          <button className="btn secondary" style={{ padding: '5px 10px', fontSize: '12px' }} onClick={logout}>退出</button>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
        <input 
          style={{ flex: 1 }} 
          placeholder="新作品标题..." 
          value={title} 
          onChange={e => setTitle(e.target.value)} 
        />
        <button className="btn" onClick={createWork}>创建</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px' }}>
        {works.map(w => (
          <div key={w.id} style={{ background: 'var(--panel-bg)', padding: '15px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <h3 style={{ marginBottom: '10px' }}>{w.title}</h3>
            <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
              <button className="btn" style={{ fontSize: '14px' }}>去编辑</button>
              <button className="btn secondary" style={{ fontSize: '14px' }} onClick={() => exportWork(w)}>导出发给朋友</button>
            </div>
          </div>
        ))}
        {works.length === 0 && <p style={{ color: 'var(--text-muted)' }}>还没有作品，快去创建一个吧。</p>}
      </div>
    </div>
  );
}