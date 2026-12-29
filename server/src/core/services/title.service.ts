import { ai, GEMINI_TEXT_MODEL } from '#config/gemini.js';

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

const TITLE_PROMPT = `You write captions like a chronically online Gen Z Pinterest user.
- Name the main subject clearly, then add attitude.
- Mostly lowercase, punchy and playful.
- Use one or two Gen Z phrases that fit, such as: it's giving, main character, lowkey, no cap, ate, core, era, rent free, delulu. Vary the slang and don't repeat the same phrase.
- End with 1 to 3 emojis that match the subject (e.g. 🏎️ for cars, 🏔️ for mountains, 🍣 for food, 🌃 for night scenes). Don't default to ✨ or 💅.
- 4 to 10 words, under 100 characters.
- No hashtags, quotation marks or explanations.
- Nothing rude, sexual or about a person's looks or body.
- Return only the title.`;

export async function generateImageTitle(buffer: Buffer, mimeType: string): Promise<string> {
  const data = buffer.toString('base64');

  const response = await ai.models.generateContent({
    model: GEMINI_TEXT_MODEL,
    contents: [{ inlineData: { mimeType, data } }, TITLE_PROMPT],
  });

  const title = response.text?.trim();
  if (!title) throw new Error('Could not generate image title');

  return trimToMaxLength(title.replace(/^["']|["']$/g, ''));
}
