import { PutObjectCommand } from '@aws-sdk/client-s3';
import { r2 } from './r2';
import { randomUUID } from 'crypto';
import mime from 'mime';

type UploadType = 'audio' | 'lyrics' | 'sheet-music';

interface UploadOptions {
  type: UploadType;
  userId: string;
  originalName?: string;
}

export async function uploadToR2(file: File, options: UploadOptions) {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const extension = file.name.split('.').pop();
  const contentType = file.type || mime.getType(extension || '') || 'application/octet-stream';

  const fileId = randomUUID();
  const key = `${options.type}/${options.userId}/${fileId}.${extension}`;

  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET!,
    Key: key,
    Body: buffer,
    ContentType: contentType,
  });

  await r2.send(command);

  return {
    key,
    url: `https://${import.meta.env.VITE_R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${import.meta.env.VITE_R2_BUCKET}/${key}`,
    contentType,
    size: file.size
  };
}