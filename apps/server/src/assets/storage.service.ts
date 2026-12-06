import { Injectable } from '@nestjs/common';
import { promises as fs } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';

@Injectable()
export class StorageService {
  private base = process.env.UPLOAD_DIR || join(process.cwd(), 'uploads');

  async save(buffer: Buffer, originalName: string, mime: string) {
    await fs.mkdir(this.base, { recursive: true });
    const ext = originalName.includes('.')
      ? originalName.split('.').pop()
      : 'bin';
    const filename = `${randomUUID()}.${ext}`;
    await fs.writeFile(join(this.base, filename), buffer);
    return { url: `/uploads/${filename}`, filename, mime, size: buffer.length };
  }

  async remove(filename: string) {
    try {
      await fs.unlink(join(this.base, filename));
    } catch {
      // ignore
    }
  }
}
