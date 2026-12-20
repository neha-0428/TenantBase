import { GoogleGenAI, Type } from '@google/genai';
import { Injectable, Logger } from '@nestjs/common';
import z from 'zod';

export interface ImproveDocumentResult {
  improvedTitle: string;
  improvedData: Record<string, unknown>;
  changesSummary: string[];
  aiFallback: boolean;
  fallbackReason?: string;
}

const aiResponseSchema = z.object({
  improvedTitle: z.string().min(1),
  improvedDataJson: z.string(),
  changesSummary: z.array(z.string()),
});
@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly ai: GoogleGenAI | null;
  private readonly model: string = 'gemini-3.8-flash';
  private readonly timeoutMs = 10_000;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      this.logger.warn(
        'GEMINI_API_KEY is not set. AI endpoint will use graceful fallback',
      );
      this.ai = null;
    } else {
      this.ai = new GoogleGenAI({ apiKey });
    }
  }

  async improveDocument(
    title: string,
    data: Record<string, unknown>,
    instruction?: string,
  ): Promise<ImproveDocumentResult> {
    if (!this.ai) {
      return this.buildFallback(title, data, 'AI service is not configured');
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort, this.timeoutMs);

    try {
      const prompt = [
        'You are a professional CMS content editor.',
        `Instruction: ${instruction ?? 'Improve clarity, grammar, and professional tone.'}`,
        'Rules:',
        '- Polish the document title and any human-readable text values inside data.',
        '- Preserve the exact JSON keys and data types (numbers, booleans, arrays) of data.',
        '- Return improvedDataJson as a valid JSON-stringified object.',
        '',
        `Title: ${title}`,
        `Data: ${JSON.stringify(data)}`,
      ].join('\n');

      const response = await this.ai.models.generateContent({
        model: this.model,
        contents: prompt,
        config: {
          abortSignal: controller.signal,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              improvedTitle: { type: Type.STRING },
              improvedDataJson: { type: Type.STRING },
              changesSummary: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['improvedTitle', 'improvedDataJson', 'changesSummary'],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        return this.buildFallback(
          title,
          data,
          'Empty response from AI provider',
        );
      }

      const parsed = aiResponseSchema.safeParse(JSON.parse(rawText));
      if (!parsed.success) {
        return this.buildFallback(
          title,
          data,
          'AI response failed schema validation',
        );
      }

      const parsedData: unknown = JSON.parse(parsed.data.improvedDataJson);
      const safeData =
        parsedData && typeof parsedData === 'object' && !Array.isArray(parsed)
          ? (parsedData as Record<string, unknown>)
          : data;

      return {
        improvedTitle: parsed.data.improvedTitle.trim(),
        improvedData: safeData,
        changesSummary: parsed.data.changesSummary,
        aiFallback: false,
      };
    } catch (error) {
      const isTimeout =
        error instanceof Error &&
        (error.name === 'AbortError' ||
          error.message.toLowerCase().includes('abort'));

      const reason = isTimeout
        ? 'AI request timed out after 10 seconds'
        : 'AI provider temporarily unavailable';

      this.logger.error(
        `improveDocument failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      return this.buildFallback(title, data, reason);
    } finally {
      clearTimeout(timer);
    }
  }

  private buildFallback(
    title: string,
    data: Record<string, unknown>,
    reason: string,
  ): ImproveDocumentResult {
    return {
      improvedTitle: title,
      improvedData: data,
      changesSummary: [],
      aiFallback: true,
      fallbackReason: reason,
    };
  }
}
