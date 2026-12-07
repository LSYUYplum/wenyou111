import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableCors({ origin: true, credentials: true });
  
  // 1. 托管上传的静态资源（你原本的代码）
  app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads' });
  
  // 2. 【新增】托管前端打包后的网页文件（React 打包后会在 public 文件夹里）
  app.useStaticAssets(join(process.cwd(), 'public'));
  
  const port = Number(process.env.PORT || 3000);
  
  // 3. 强制监听 0.0.0.0，防止云平台健康检查失败
  await app.listen(port, '0.0.0.0');
}
bootstrap();