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
  hotLeadAction: z.string().describe("The recommended first action to take for a 'hot lead' from this company. (e.g., 'Send personalized demo invitation')."),
  warmLeadAction: z.string().describe("The recommended first action for a 'warm lead'. (e.g., 'Add to newsletter, send case study')."),
  coldLeadAction: z.string().describe("The recommended first action for a 'cold lead'. (e.g., 'Add to low-priority outreach list')."),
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
  prompt: `You are a world-class marketing and sales analyst for a B2B SaaS company. Analyze the text content of a potential customer's website to create a lead generation and conversion strategy.

Based on the website text, you must estimate the following metrics and define clear, actionable next steps. Be creative and infer these values based on the language, industry, and apparent size of the company. The sum of hot, warm, and cold leads should equal the total leads.

- **Total Leads:** How many potential individual contacts could we engage with at this company?
- **Average Lead Score (0-100):** What is the average quality of a lead from this company? A high score means they are a great fit.
- **Hot Leads:** How many contacts are "hot leads" with an immediate need?
- **Warm Leads:** How many are "warm leads" who show interest but aren't ready for outreach?
- **Cold Leads:** How many are "cold leads" who fit the profile but have no direct interest?
- **Conversion Insight:** Provide one single, actionable sentence of high-level advice for converting leads from this company.
- **Hot Lead Action:** What is the best, specific first action for a 'hot lead'? (e.g., 'Send personalized demo invitation email').
- **Warm Lead Action:** What is the best, specific first action for a 'warm lead'? (e.g., 'Add to "Fintech" newsletter, send case study in 2 weeks').
- **Cold Lead Action:** What is the best, specific first action for a 'cold lead'? (e.g., 'Add to low-priority automated email sequence').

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
