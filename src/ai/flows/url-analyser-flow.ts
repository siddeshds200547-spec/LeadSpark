'use server';
/**
 * @fileOverview URL Analyzer AI agent.
 *
 * - analyseUrl - A function that handles the URL analysis process.
 * - UrlAnalyserInput - The input type for the function.
 * - UrlAnalyserOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { JSDOM } from 'jsdom';


const UrlAnalyserInputSchema = z.object({
  url: z.string().url().describe("The URL of the website to analyze."),
});
export type UrlAnalyserInput = z.infer<typeof UrlAnalyserInputSchema>;

const UrlAnalyserOutputSchema = z.object({
  totalLeads: z.number().describe('The estimated total number of potential leads or contacts that can be generated from this company/website.'),
  averageScore: z.number().min(0).max(100).describe('An average lead score representing the overall quality of the leads from this source.'),
  hotLeads: z.number().describe('The estimated number of high-priority "hot leads" that are ready for immediate engagement.'),
  warmLeads: z.number().describe('The estimated number of "warm leads" that have shown some interest but are not ready for immediate engagement.'),
  coldLeads: z.number().describe('The estimated number of "cold leads" that have not yet shown interest.'),
  conversionInsight: z.string().describe('A key insight or piece of advice on how to best approach converting these leads.'),
});
export type UrlAnalyserOutput = z.infer<typeof UrlAnalyserOutputSchema>;


async function getWebsiteText(url: string): Promise<string> {
    try {
        const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        if (!response.ok) {
            // This will be caught by the try/catch block
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const html = await response.text();
        const dom = new JSDOM(html);
        
        // Remove script and style elements
        dom.window.document.querySelectorAll('script, style').forEach(element => element.remove());
        
        const text = dom.window.document.body.textContent || '';
        // Return a manageable chunk of text, cleaned up.
        return text.replace(/\s+/g, ' ').trim().slice(0, 8000);
    } catch (error) {
        console.error('Error fetching or parsing URL content:', error);
        // This specific error message is crucial for the UI to display a helpful message.
        throw new Error('Could not retrieve content from the provided URL. Please check if it is a valid, public website.');
    }
}


export async function analyseUrl(
  input: UrlAnalyserInput
): Promise<UrlAnalyserOutput> {
  return urlAnalyserFlow(input);
}

const prompt = ai.definePrompt({
  name: 'urlAnalyserPrompt',
  input: { schema: z.object({ textContent: z.string() }) },
  output: { schema: UrlAnalyserOutputSchema },
  prompt: `You are a world-class marketing and sales analyst. Your task is to analyze the text content of a company's website to assess its potential for generating sales leads for a B2B SaaS company.

Based on the website text provided, you must estimate the following metrics. Be creative and infer these values based on the language, industry, and apparent size of the company. The sum of hot, warm, and cold leads should equal the total leads.

- **Total Leads:** Based on the company's description, how many potential individual contacts or leads could you reasonably expect to engage with at this company? (e.g., a small startup might be 1-5, a large enterprise could be 50+).
- **Average Lead Score (0-100):** What is the average quality of a lead from this company? A high score means they are a great fit for our B2B SaaS product. Consider factors like their industry, stated goals, and business model.
- **Hot Leads:** Of the total leads, how many would you classify as "hot leads" - individuals or departments that seem to have an immediate need or high potential for conversion?
- **Warm Leads:** Of the total leads, how many are "warm leads" - those who have shown some interest or fit the profile but aren't ready for immediate outreach.
- **Cold Leads:** Of the total leads, how many are "cold leads" - those who fit the general target audience but have shown no direct interest yet.
- **Conversion Insight:** Provide one single, actionable sentence of advice on the best way to approach and convert the leads from this company.

Analyze the following website content:
---
{{{textContent}}}
---
`,
});

const urlAnalyserFlow = ai.defineFlow(
  {
    name: 'urlAnalyserFlow',
    inputSchema: UrlAnalyserInputSchema,
    outputSchema: UrlAnalyserOutputSchema,
  },
  async (input) => {
    const textContent = await getWebsiteText(input.url);
    const { output } = await prompt({ textContent });
    return output!;
  }
);
