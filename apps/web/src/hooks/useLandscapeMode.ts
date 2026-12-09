// apps/web/src/hooks/useLandscapeMode.ts
import { useEffect } from 'react';

export const useLandscapeMode = () => {
  useEffect(() => {
    const lockOrientation = async () => {
      try {
        // 尝试强制锁定为横屏 (需要浏览器支持且通常需要在全屏模式下)
        if (screen.orientation && (screen.orientation as any).lock) {
          await (screen.orientation as any).lock('landscape');
        }
      } catch (error) {
        console.log('屏幕方向锁定被浏览器拒绝，将依赖 CSS 进行提示。');
      }
    };

    lockOrientation();

    // 监听尺寸变化，如果在移动端处于竖屏，则触发 UI 提示
    const checkOrientation = () => {
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      const isPortrait = window.innerHeight > window.innerWidth;
      
      if (isMobile && isPortrait) {
        document.body.classList.add('force-landscape-prompt');
      } else {
        document.body.classList.remove('force-landscape-prompt');
      }
    };

    window.addEventListener('resize', checkOrientation);
    checkOrientation();

    return () => window.removeEventListener('resize', checkOrientation);
  }, []);
};