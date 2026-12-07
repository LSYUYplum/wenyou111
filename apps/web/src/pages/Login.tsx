import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 纯本地注册登录，不走任何网络请求
    const users = JSON.parse(localStorage.getItem('mock_users') || '[]');

    if (isLogin) {
      const user = users.find((u: any) => u.email === email && u.password === password);
      if (user) {
        setAuth('fake-token', user);
        navigate('/');
      } else {
        alert('邮箱或密码错误');
      }
    } else {
      if (users.find((u: any) => u.email === email)) {
        return alert('该邮箱已注册');
      }
      const newUser = { id: Date.now().toString(), email, password, nickname };
      users.push(newUser);
      localStorage.setItem('mock_users', JSON.stringify(users));
      alert('注册成功，请登录！');
      setIsLogin(true);
    }
  };

  return (
    <div style={{ padding: '40px 20px', maxWidth: '400px', margin: '0 auto' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '30px', color: 'var(--primary)' }}>
        {isLogin ? '登录文游' : '注册账号'}
      </h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <input type="email" placeholder="邮箱" value={email} onChange={e => setEmail(e.target.value)} required />
        <input type="password" placeholder="密码" value={password} onChange={e => setPassword(e.target.value)} required />
        {!isLogin && (
          <input type="text" placeholder="昵称" value={nickname} onChange={e => setNickname(e.target.value)} required />
        )}
        <button type="submit" className="btn" style={{ marginTop: '10px' }}>
          {isLogin ? '登录' : '注册'}
        </button>
      </form>
      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <button className="btn secondary" onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? '没有账号？去注册' : '已有账号？去登录'}
        </button>
      </div>
    </div>
  );
}