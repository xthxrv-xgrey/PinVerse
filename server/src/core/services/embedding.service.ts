import cloudinary from '#config/cloudinary.js';
import { ai } from '#config/gemini.js';

async function embed(contents: Parameters<typeof ai.models.embedContent>[0]['contents']) {
  const res = await ai.models.embedContent({
    model: 'gemini-embedding-2',
    contents,
    config: { outputDimensionality: 768 },
  });
  const values = res.embeddings?.[0]?.values;
  if (!values) throw new Error('No embedding returned');
  return values;
}

export async function embedPin(publicId: string, title: string) {
  // Fetch a small JPEG copy to keep the embedding payload lightweight.
  const url = cloudinary.url(publicId, {
    secure: true,
    width: 768,
    height: 768,
    crop: 'limit',
    format: 'jpg',
  });
  const res = await fetch(url);
  if (!res.ok) throw new Error('Could not fetch image');
  const data = Buffer.from(await res.arrayBuffer()).toString('base64');
  const image = { inlineData: { mimeType: 'image/jpeg', data } };
  return embed(title ? [title, image] : [image]);
}

export const embedQuery = (q: string) => embed(`task: search result | query: ${q}`);

export async function embedSearchImage(buffer: Buffer, mimeType: string) {
  const data = buffer.toString('base64');
  return embed([{ inlineData: { mimeType, data } }]);
}
