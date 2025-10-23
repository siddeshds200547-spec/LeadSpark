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
  overallScore: z.number().describe("A score from 0-100 representing the overall potential of the company at the URL as a lead."),
  conversionProbability: z.number().describe("A percentage from 0-100 indicating the likelihood of converting this lead."),
  recommendedAction: z.string().describe("A single, actionable recommendation for the next step to take with this lead."),
  identifiedPainPoints: z.array(z.string()).describe("A list of key pain points or challenges the company might be facing, based on the website content."),
  technologyStack: z.array(z.string()).describe("A list of technologies identified from the website."),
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
      return textContent.replace(/<[^>]*>/g, ' ').replace(/\s\s+/g, ' ').substring(0, 8000);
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
  prompt: `You are a world-class business analyst and lead qualification expert. Your task is to analyze the content of the provided company URL to assess its potential as a sales lead.

Analyze the content of the URL provided by the user using the fetchUrlContent tool. Based on your analysis of the website content, provide the following:

1.  **Overall Score**: An estimated score (0-100) of the company's potential as a lead.
2.  **Conversion Probability**: The likelihood (0-100%) of converting this company into a customer.
3.  **Recommended Action**: The single most impactful next step to take.
4.  **Identified Pain Points**: Key business challenges or needs you can infer from their website.
5.  **Technology Stack**: Any technologies you can identify that they are using.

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
