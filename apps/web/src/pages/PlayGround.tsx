import { useState } from 'react';

export default function PlayGround() {
  const [gameData, setGameData] = useState<any>(null);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        setGameData(json);
      } catch (err) {
        alert('文件格式错误');
      }
    };
    reader.readAsText(file);
  };

  if (gameData) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>{gameData.title}</h2>
        <p style={{ marginTop: '20px', color: 'gray' }}>{gameData.content}</p>
        <button className="btn" style={{ marginTop: '30px' }} onClick={() => setGameData(null)}>退出游玩</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px', textAlign: 'center' }}>
      <h2>游玩大厅</h2>
      <p style={{ margin: '20px 0', color: 'gray' }}>请导入作者发给你的 .json 作品文件</p>
      <input type="file" accept=".json" onChange={handleImport} style={{ display: 'inline-block' }} />
    </div>
  );
}