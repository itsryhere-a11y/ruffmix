import { handleUpload } from '@vercel/blob/client';
import { who, limit } from './_lib.js';
export async function POST(request) {
  try {
    return Response.json(await handleUpload({ request, body: await request.json(),
      onBeforeGenerateToken: async path => {
        const me = await who(request);
        if (!me || !path.startsWith(`media/${me}/`)) throw new Error('Log in to upload');
        if (!await limit('up:' + me, 30, 86400)) throw new Error('Daily upload limit reached');
        // videos get a bigger size limit than songs and images
        const video = /\.(mp4|m4v|webm|mov)$/i.test(path);
        return video ? { allowedContentTypes: ['video/mp4', 'video/x-m4v', 'video/webm', 'video/quicktime'], addRandomSuffix: true, maximumSizeInBytes: 5e8 }
          : { allowedContentTypes: ['audio/*', 'image/jpeg', 'image/png', 'image/webp'], addRandomSuffix: true, maximumSizeInBytes: 5e7 };
      } }));
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}
