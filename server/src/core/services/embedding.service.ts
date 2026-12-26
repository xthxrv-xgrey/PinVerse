import { GoogleGenAI } from '@google/genai';
import env from '#config/env.js';
import cloudinary from '#config/cloudinary.js';

const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

async function embed(contents: any) {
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
  // small JPEG copy: the model takes PNG or JPEG, not WebP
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
