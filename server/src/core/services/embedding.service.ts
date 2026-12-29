import { GoogleGenAI } from '@google/genai';
import env from '#config/env.js';
import cloudinary from '#config/cloudinary.js';

const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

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

  const image = {
    inlineData: {
      mimeType,
      data,
    },
  };

  return embed([image]);
}

export async function generateImageTitle(buffer: Buffer, mimeType: string): Promise<string> {
  const data = buffer.toString('base64');

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: [
      {
        inlineData: {
          mimeType,
          data,
        },
      },
      `Generate a Pinterest-style title for this image.

      Rules:
      - Describe the main subject of the image.
      - Make it descriptive, natural, and appealing.
      - Keep it between 3 and 10 words.
      - Do not use hashtags.
      - Do not add explanations or quotation marks.
      - Return only the title.`,
    ],
  });

  const title = response.text?.trim();

  if (!title) {
    throw new Error('Could not generate image title');
  }

  return title
    .replace(/^["']|["']$/g, '')
    .trim()
    .slice(0, 100)
    .trim();
}
