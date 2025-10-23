'use server';

/**
 * @fileOverview A URL analysis AI agent.
 *
 * - analyseUrl - A function that handles the URL analysis process.
 * - UrlAnalyserInput - The input type for the analyseUrl function.
 * - UrlAnalyserOutput - The return type for the analyseUrl function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UrlAnalyserInputSchema = z.object({
  url: z.string().url().describe('The URL to be analyzed.'),
});
export type UrlAnalyserInput = z.infer<typeof UrlAnalyserInputSchema>;

const UrlAnalyserOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the content of the URL.'),
  keywords: z.array(z.string()).describe('A list of main keywords from the URL content.'),
});
export type UrlAnalyserOutput = z.infer<typeof UrlAnalyserOutputSchema>;

const fetchUrlContentTool = ai.defineTool(
  {
    name: 'fetchUrlContent',
    description: 'Fetches the text content of a given URL.',
    inputSchema: z.object({url: z.string().url()}),
    outputSchema: z.string(),
  },
  async ({url}) => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      // This is a simplified text extraction.
      // A more robust solution would use a library like Cheerio to parse HTML.
      const textContent = await response.text();
      return textContent.replace(/<[^>]*>/g, ' ').replace(/\s\s+/g, ' ').substring(0, 5000);
    } catch (error: any) {
      console.error('Error fetching URL content:', error);
      return `Failed to fetch content from URL. Error: ${error.message}`;
    }
  }
);

const prompt = ai.definePrompt({
  name: 'urlAnalyserPrompt',
  input: {schema: UrlAnalyserInputSchema},
  output: {schema: UrlAnalyserOutputSchema},
  tools: [fetchUrlContentTool],
  prompt: `You are a URL content analysis expert. Analyze the content of the provided URL by using the available tool and provide a summary and a list of keywords.

URL: {{{url}}}`,
});

const urlAnalyserFlow = ai.defineFlow(
  {
    name: 'urlAnalyserFlow',
    inputSchema: UrlAnalyserInputSchema,
    outputSchema: UrlAnalyserOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);


export async function analyseUrl(
  input: UrlAnalyserInput
): Promise<UrlAnalyserOutput> {
  return urlAnalyserFlow(input);
}
