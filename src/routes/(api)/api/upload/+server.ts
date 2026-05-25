import { PutObjectCommand } from '@aws-sdk/client-s3';
import { r2 } from '$lib/r2';
import { json } from '@sveltejs/kit';

export async function POST({ request }) {
  const form = await request.formData();
  const file = form.get('file') as File;

  if (!file) return json({ error: 'No file provided' }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());

  const command = new PutObjectCommand({
    Bucket: import.meta.env.VITE_R2_BUCKET_NAME,
    Key: file.name,
    Body: buffer,
    ContentType: file.type,
  });

  await r2.send(command);

  return json({ success: true });
}