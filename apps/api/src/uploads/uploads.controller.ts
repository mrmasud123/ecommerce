import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { BadRequestException, Controller, Post, Query, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { AdminGuard } from '../auth/admin.guard.js';
import { imageExtension } from './image-type.js';
import { UPLOAD_DIR } from './upload-dir.js';

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const FOLDERS = ['banners', 'categories', 'products'] as const;

// The parts of a multer file we use (kept in memory, so `buffer` is set).
type UploadedImage = { buffer: Buffer; size: number; originalname: string };

// POST /api/admin/uploads?folder=categories  (multipart/form-data, field "file")
// Saves the image and returns its public link: { url }.
@Controller('admin/uploads')
@UseGuards(AdminGuard)
export class UploadsController {
  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_BYTES, files: 1 } }))
  async upload(@UploadedFile() file: UploadedImage | undefined, @Query('folder') folder: string, @Req() req: Request) {
    if (!FOLDERS.includes(folder as (typeof FOLDERS)[number])) {
      throw new BadRequestException(`Folder must be one of: ${FOLDERS.join(', ')}`);
    }
    if (!file) throw new BadRequestException('Choose an image to upload');
    const ext = imageExtension(file.buffer);
    if (!ext) throw new BadRequestException('The file must be a JPG, PNG, WebP, GIF or AVIF image');

    const dir = join(UPLOAD_DIR, folder);
    await mkdir(dir, { recursive: true });
    const name = `${randomUUID()}.${ext}`;
    await writeFile(join(dir, name), file.buffer);

    // PUBLIC_API_URL is the API's address as browsers see it; without it, use the address this request came to.
    const base = (process.env.PUBLIC_API_URL ?? `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
    return { url: `${base}/uploads/${folder}/${name}` };
  }
}
