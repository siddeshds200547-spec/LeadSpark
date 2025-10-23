'use server';
/**
 * @fileOverview A URL analysis AI agent.
 *
 * - urlAnalyser - A function that handles the URL analysis process.
 * - UrlAnalyserInput - The input type for the urlAnalyser function.
 * - UrlAnalyserOutput - The return type for the urlAnalyser function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const UrlAnalyserInputSchema = z.object({
  url: z.string().url().describe('The URL to analyze.'),
});
export type UrlAnalyserInput = z.infer<typeof UrlAnalyserInputSchema>;

export const UrlAnalyserOutputSchema = z.object({
  summary: z.string().describe('A brief summary of the content of the URL.'),
  keywords: z.array(z.string()).describe('A list of keywords related to the content of the URL.'),
});
export type UrlAnalyserOutput = z.infer<typeof UrlAnalyserOutputSchema>;

export async function urlAnalyser(input: UrlAnalyserInput): Promise<UrlAnalyserOutput> {
  return urlAnalyserFlow(input);
}

const urlAnalyserFlow = ai.defineFlow(
  {
    name: 'urlAnalyserFlow',
    inputSchema: UrlAnalyserInputSchema,
    outputSchema: UrlAnalyserOutputSchema,
  },
  async ({ url }) => {
    const { output } = await ai.generate({
      prompt: `Analyze the content of the URL: ${url}. Provide a summary and a list of keywords.`,
      output: { schema: UrlAnalyserOutputSchema },
    });
    return output!;
  }
);
