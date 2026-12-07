import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Workspace from './pages/Workspace';
import { useAuthStore } from './store/auth';

export default function App() {
  const token = useAuthStore((s) => s.token);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={token ? <Workspace /> : <Navigate to="/login" />} />
    </Routes>
  );
}import PlayGround from './pages/PlayGround';

// 在 <Routes> 里面加上：
<Route path="/playground" element={<PlayGround />} />