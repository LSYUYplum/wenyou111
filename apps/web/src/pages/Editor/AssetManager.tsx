// apps/web/src/components/Editor/AssetManager.tsx
import React, { useState } from 'react';
import { ImageUtils } from '../../utils/image';

export default function AssetManager() {
  const [characters, setCharacters] = useState<string[]>([]);
  const [backgrounds, setBackgrounds] = useState<string[]>([]);

  // 功能9、10、52：处理图片上传并转 Base64 存储
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'char' | 'bg') => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await ImageUtils.compressAndEncode(file);
      if (type === 'char') setCharacters(prev => [...prev, base64]);
      else setBackgrounds(prev => [...prev, base64]);
    } catch (err) {
      alert('图片处理失败');
    }
  };

  return (
    <div style={{ padding: '20px', background: '#fff', borderRadius: '8px' }}>
      <h3>素材库管理</h3>
      
      <div style={{ marginBottom: '20px' }}>
        <label>上传角色立绘</label>
        <input type="file" accept="image/*" onChange={(e) => handleUpload(e, 'char')} />
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          {characters.map((c, i) => <img key={i} src={c} alt="立绘" style={{ width: '50px', height: '50px', objectFit: 'cover' }} />)}
        </div>
      </div>

      <div>
        <label>上传背景/音乐</label>
        <input type="file" accept="image/*" onChange={(e) => handleUpload(e, 'bg')} />
        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          {backgrounds.map((b, i) => <img key={i} src={b} alt="背景" style={{ width: '80px', height: '45px', objectFit: 'cover' }} />)}
        </div>
      </div>
    </div>
  );
}