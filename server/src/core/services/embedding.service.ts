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
      `Write a title for this image the way a Gen Z user would caption it on Pinterest.
- Start from what is actually in the image and keep the main subject clear, so the pin can still be found by search.
- Playful, casual and specific. Avoid generic titles like 'Beautiful sunset view' or 'Aesthetic room decor'.
- Light slang is fine (main character, lowkey, core, era, vibes), at most one slang phrase, and don't force it.
- 3 to 8 words, under 100 characters.
- No hashtags, emojis, quotation marks or explanations.
- Nothing rude, sexual or about a person's looks or body.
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
