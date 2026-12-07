import { useEffect, useState } from 'react';
import { supabase } from '../api/client';
import { useAuthStore } from '../store/auth';

export default function Workspace() {
  const [works, setWorks] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const { user, logout } = useAuthStore();

  const fetchWorks = async () => {
    try {
      // 从 Supabase 获取当前用户的作品
      const { data, error } = await supabase
        .from('works')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setWorks(data || []);
    } catch (e: any) {
      console.error('获取作品失败:', e.message);
    }
  };

  useEffect(() => { fetchWorks(); }, []);

  const createWork = async () => {
    if (!title) return alert('请输入作品名');
    try {
      // 向 Supabase 插入新作品
      const { error } = await supabase
        .from('works')
        .insert([{ title, author_id: user?.id }]);
      
      if (error) throw error;
      setTitle('');
      fetchWorks();
    } catch (e: any) { 
      alert('创建失败: ' + e.message); 
    }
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
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '15px' }}>状态: 已发布</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn" style={{ flex: 1, fontSize: '14px' }}>编辑</button>
              <button className="btn secondary" style={{ flex: 1, fontSize: '14px' }}>试玩</button>
            </div>
          </div>
        ))}
        {works.length === 0 && <p style={{ color: 'var(--text-muted)' }}>还没有作品，快去创建一个吧。</p>}
      </div>
    </div>
  );
}