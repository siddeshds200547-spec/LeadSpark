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
  leadPotential: z.object({
    overallScore: z.number().min(0).max(100).describe('A score from 0-100 representing the lead potential.'),
    conversionProbability: z.number().min(0).max(100).describe('The estimated probability of conversion as a percentage.'),
  }),
  recommendedAction: z.string().describe('The single most important next action to take with this lead.'),
  painPoints: z.array(z.string()).describe('A list of potential pain points or challenges the company might be facing.'),
  technologyStack: z.array(z.string()).describe('A list of technologies identified on the website.'),
});
export type UrlAnalyserOutput = z.infer<typeof UrlAnalyserOutputSchema>;


async function getWebsiteText(url: string): Promise<string> {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch URL: ${response.statusText}`);
        }
        const html = await response.text();
        const dom = new JSDOM(html);
        const text = dom.window.document.body.textContent || '';
        // Return a manageable chunk of text
        return text.replace(/\s+/g, ' ').trim().slice(0, 8000);
    } catch (error) {
        console.error('Error fetching or parsing URL content:', error);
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
  prompt: `You are a world-class marketing and sales analyst. Your task is to analyze the text content of a company's website to assess its potential as a sales lead for a B2B SaaS company that provides AI-powered marketing automation tools.

Based on the website text provided below, evaluate the company and provide the requested analysis.

- **Lead Potential Score (0-100):** How strong of a fit is this company? Consider factors like industry, apparent company size/maturity, and whether their business model could benefit from marketing automation. High scores for companies in tech, e-commerce, or marketing-heavy industries.
- **Conversion Probability (0-100%):** Estimate the likelihood of converting this lead. This should correlate with the score but also factor in any language suggesting they are growth-focused, hiring, or expanding.
- **Recommended Action:** What is the immediate, single next step? (e.g., "Send targeted email sequence about scaling customer engagement," "Schedule discovery call to discuss lead nurturing," "Add to cold outreach campaign for webinar on AI in marketing").
- **Identified Pain Points:** Based on their website language (e.g., "struggling to reach customers," "improve our marketing"), what business challenges are they likely facing?
- **Technology Stack:** Identify any mentioned technologies, platforms, or integrations (e.g., Shopify, Salesforce, HubSpot, etc.). If none are mentioned, provide an empty array.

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
