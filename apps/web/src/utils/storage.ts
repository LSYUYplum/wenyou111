// apps/web/src/utils/storage.ts
import { VNProject } from '../types';

export const StorageManager = {
  // 功能12：自动保存到 localStorage
  autoSaveProject: (projectData: VNProject) => {
    try {
      localStorage.setItem('vn_project_current', JSON.stringify(projectData));
      console.log('✅ 项目已自动保存');
    } catch (e) {
      console.error('❌ 自动保存失败:', e);
    }
  },

  // 读取项目
  loadProject: (): VNProject | null => {
    const data = localStorage.getItem('vn_project_current');
    return data ? JSON.parse(data) : null;
  },

  // 功能53：导出 JSON
  exportProjectJSON: (projectData: VNProject) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectData, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `${projectData.projectName || '文游项目'}.json`;
    a.click();
  },

  // 功能53：导入 JSON（新增，解决报错的关键）
  importProjectJSON: (file: File, callback: (err: Error | null, data: VNProject | null) => void) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsedData = JSON.parse(event.target?.result as string);
        callback(null, parsedData);
      } catch (error) {
        callback(error as Error, null);
      }
    };
    reader.readAsText(file);
  },

  // 功能51/52：图片压缩并转 Base64 (保留你之前写的名字)
  compressAndEncodeImage: (file: File, maxWidth: number = 1080, quality: number = 0.7): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', quality));
          } else {
            reject(new Error('Canvas context is null'));
          }
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  }
};