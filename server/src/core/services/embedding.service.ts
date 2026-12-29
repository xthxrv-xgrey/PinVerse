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

const MAX_TITLE_LENGTH = 100;

function trimToMaxLength(text: string, maxLength = MAX_TITLE_LENGTH): string {
  const clean = text.trim();
  if (clean.length <= maxLength) return clean;

  // Walk by grapheme so multi-code-unit emojis (e.g. ZWJ sequences) are never split
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  let safe = '';
  for (const { segment } of segmenter.segment(clean)) {
    if (safe.length + segment.length > maxLength) break;
    safe += segment;
  }

  // Cut at the last full word when possible
  const lastSpace = safe.lastIndexOf(' ');
  return (lastSpace > 0 ? safe.slice(0, lastSpace) : safe).trim();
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
      `You write captions like a chronically online Gen Z Pinterest user.
- Name the main subject clearly, then add attitude.
- Mostly lowercase, punchy and playful.
- Use one or two Gen Z phrases that fit, such as: it's giving, main character, lowkey, no cap, ate, core, era, rent free, delulu. Vary the slang and don't repeat the same phrase.
- End with 1 to 3 emojis that match the subject (e.g. 🏎️ for cars, 🏔️ for mountains, 🍣 for food, 🌃 for night scenes). Don't default to ✨ or 💅.
- 4 to 10 words, under 100 characters.
- No hashtags, quotation marks or explanations.
- Nothing rude, sexual or about a person's looks or body.
- Return only the title.`,
    ],
  });

  const title = response.text?.trim();

  if (!title) {
    throw new Error('Could not generate image title');
  }

  return trimToMaxLength(title.replace(/^["']|["']$/g, ''));
}
