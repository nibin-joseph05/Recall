import { logger } from './logger';

const GEMINI_MODEL = 'gemini-3.5-flash';
const API_BASE = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

function getApiKey(): string {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  if (!key) {
    throw new Error('VITE_GEMINI_API_KEY is not set. Add it to your .env file.');
  }
  return key;
}

export async function sendMessage(prompt: string): Promise<string> {
  const apiKey = getApiKey();

  logger.ai(`Sending prompt to Gemini (${GEMINI_MODEL}), prompt length: ${prompt.length} chars`);

  const response = await fetch(`${API_BASE}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  if (!response.ok) {
    const errorMsg = `Gemini API error: ${response.status} ${response.statusText}`;
    logger.error(errorMsg, 'geminiService');
    throw new Error(errorMsg);
  }

  const data = await response.json();
  const text: string = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  logger.ai(`Gemini responded, output length: ${text.length} chars`);
  return text;
}
