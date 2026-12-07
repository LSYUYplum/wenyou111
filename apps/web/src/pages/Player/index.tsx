// 在 GameContent 组件内部修改：
// 找到这一行：
// <div className="bg-layer" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1920")' }}></div>

// 替换为：
const defaultBg = project?.assets.backgrounds[0]?.url || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1920';

<div 
  className="bg-layer" 
  style={{ backgroundImage: `url("${defaultBg}")` }}
></div>