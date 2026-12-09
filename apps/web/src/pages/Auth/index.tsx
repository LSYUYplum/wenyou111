// apps/web/src/pages/Auth/index.tsx
import React, { useState } from 'react';

export default function AuthPage({ onLogin }: { onLogin: () => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return alert('请输入账号密码');

    try {
      // 这里对接你 apps/server 的 API
      // 假设接口为 /api/auth/login 和 /api/auth/register
      const endpoint = isLogin ? 'http://localhost:3000/api/auth/login' : 'http://localhost:3000/api/auth/register';
      
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        // 成功后保存 token，并进入游戏
        localStorage.setItem('vn_token', data.token);
        alert(isLogin ? '登录成功' : '注册成功');
        onLogin();
      } else {
        alert(data.message || '操作失败');
      }
    } catch (err) {
      console.error(err);
      // 如果后端还没写好，先做本地模拟跳转测试
      alert('后端未连接，已使用本地测试模式进入');
      onLogin();
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#1a1a1a', color: '#fff' }}>
      <div style={{ width: '350px', padding: '40px', background: '#2a2a2a', borderRadius: '10px', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>{isLogin ? '登录文游工坊' : '注册新账号'}</h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input 
            type="text" 
            placeholder="账号" 
            value={username} 
            onChange={e => setUsername(e.target.value)}
            style={{ padding: '12px', borderRadius: '4px', border: '1px solid #444', background: '#111', color: '#fff' }}
          />
          <input 
            type="password" 
            placeholder="密码" 
            value={password} 
            onChange={e => setPassword(e.target.value)}
            style={{ padding: '12px', borderRadius: '4px', border: '1px solid #444', background: '#111', color: '#fff' }}
          />
          <button type="submit" style={{ padding: '12px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginTop: '10px' }}>
            {isLogin ? '登 录' : '注 册'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#888', cursor: 'pointer' }} onClick={() => setIsLogin(!isLogin)}>
          切换至 {isLogin ? '注册' : '登录'}
        </div>
      </div>
    </div>
  );
}