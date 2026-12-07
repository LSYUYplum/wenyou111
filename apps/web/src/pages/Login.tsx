import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 这里的 URL 和 Key 就是你之前配置的
      const url = isLogin 
        ? 'https://izrnujxktewxcjobfqe.supabase.co/auth/v1/token?grant_type=password'
        : 'https://izrnujxktewxcjobfqe.supabase.co/auth/v1/signup';
      
      const payload = isLogin 
        ? { email, password } 
        : { email, password, data: { nickname } };

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'sb_publishable_KEEf-fVcWT9ikxLAu_5-6A_5KK85vWR' // 你的 Publishable Key
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || data.message || '操作失败');

      if (isLogin) {
        // 登录成功，保存状态并跳转
        setAuth(data.access_token, {
          id: data.user.id,
          email: data.user.email,
          nickname: data.user.user_metadata?.nickname || '玩家',
          role: 'USER'
        });
        navigate('/');
      } else {
        alert('注册成功，请直接登录！');
        setIsLogin(true);
      }
    } catch (err: any) {
      alert(err.message || '操作失败，请检查网络');
    } finally {
      setLoading(false);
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
        <button type="submit" className="btn" disabled={loading} style={{ marginTop: '10px' }}>
          {loading ? '处理中...' : (isLogin ? '登录' : '注册')}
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