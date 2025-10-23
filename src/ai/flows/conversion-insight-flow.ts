'use server';
/**
 * @fileOverview Generates conversion insights from a list of scored leads.
 *
 * - generateConversionInsight - A function that handles the insight generation process.
 * - ConversionInsightInput - The input type for the function.
 * - ConversionInsightOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { Lead } from '@/app/data/leads';

const ConversionInsightInputSchema = z.object({
  leads: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
      avatar: z.string(),
      industry: z.enum(['Tech', 'Healthcare', 'Finance', 'Retail', 'Manufacturing']),
      companySize: z.enum(['1-10', '11-50', '51-200', '201-1000', '1000+']),
      jobTitle: z.string(),
      engagementScore: z.number(),
      behaviorScore: z.number(),
      demographicsScore: z.number(),
      conversionLikelihood: z.number().optional(),
      reasoning: z.string().optional(),
    })
  ).describe("A list of scored leads."),
});
export type ConversionInsightInput = z.infer<typeof ConversionInsightInputSchema>;


const ConversionInsightOutputSchema = z.object({
  insight: z
    .string()
    .describe('A short, actionable insight based on the provided lead data. Identify the key trend or characteristic of the highest-scoring leads.'),
});
export type ConversionInsightOutput = z.infer<typeof ConversionInsightOutputSchema>;

export async function generateConversionInsight(input: ConversionInsightInput): Promise<ConversionInsightOutput> {
  return conversionInsightFlow(input);
}

const prompt = ai.definePrompt({
  name: 'conversionInsightPrompt',
  input: { schema: ConversionInsightInputSchema },
  output: { schema: ConversionInsightOutputSchema },
  prompt: `You are a senior marketing strategist. Based on the following list of scored leads, provide a single, concise, and actionable insight. Focus on the most prominent trend you see in the high-scoring leads (e.g., a specific industry, company size, or a combination of factors).

Leads data:
{{{jsonStringify leads}}}
`,
});

const conversionInsightFlow = ai.defineFlow(
  {
    name: 'conversionInsightFlow',
    inputSchema: ConversionInsightInputSchema,
    outputSchema: ConversionInsightOutputSchema,
  },
  async (input) => {
    // We can only provide a limited amount of data to the prompt
    const topLeads = input.leads.sort((a,b) => (b.conversionLikelihood || 0) - (a.conversionLikelihood || 0)).slice(0, 10);
    const { output } = await prompt({ leads: topLeads });
    return output!;
  }
);
