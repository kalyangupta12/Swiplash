import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_SUMMARY_PROMPT } from '@swiplash/config';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

export async function summarizeArticle(text: string): Promise<string> {
  try {
    // Truncate input to avoid token limits
    const truncated = text.slice(0, 4000);
    const prompt = GEMINI_SUMMARY_PROMPT(truncated);
    const result = await model.generateContent(prompt);
    const summary = result.response.text().trim();
    return summary;
  } catch (error) {
    console.error('[Gemini] Summarization error:', error);
    // Fallback: return truncated original text
    return text.slice(0, 300) + '...';
  }
}
