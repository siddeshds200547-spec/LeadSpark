'use server';

/**
 * @fileOverview Lead conversion scoring AI agent.
 *
 * - leadConversionScoring - A function that handles the lead conversion scoring process.
 * - LeadConversionScoringInput - The input type for the leadConversionScoring function.
 * - LeadConversionScoringOutput - The return type for the leadConversionScoring function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LeadConversionScoringInputSchema = z.object({
  engagementScore: z
    .number()
    .describe('Lead engagement score based on website activity.'),
  behaviorScore: z.number().describe('Lead behavior score based on actions taken.'),
  demographicsScore: z
    .number()
    .describe('Lead demographics score based on profile information.'),
  industry: z.string().describe('The industry of the lead.'),
  companySize: z.string().describe('The company size of the lead.'),
  jobTitle: z.string().describe('The job title of the lead.'),
});
export type LeadConversionScoringInput = z.infer<typeof LeadConversionScoringInputSchema>;

const LeadConversionScoringOutputSchema = z.object({
  conversionLikelihood: z
    .number()
    .describe('The likelihood of the lead converting, from 0 to 100.'),
  reasoning: z.string().describe('The reasoning behind the score.'),
});
export type LeadConversionScoringOutput = z.infer<typeof LeadConversionScoringOutputSchema>;

export async function leadConversionScoring(
  input: LeadConversionScoringInput
): Promise<LeadConversionScoringOutput> {
  return leadConversionScoringFlow(input);
}

const prompt = ai.definePrompt({
  name: 'leadConversionScoringPrompt',
  input: {schema: LeadConversionScoringInputSchema},
  output: {schema: LeadConversionScoringOutputSchema},
  prompt: `You are an expert marketing analyst specializing in lead conversion scoring. You will receive engagement, behavior, and demographics scores, as well as lead information, and output a conversion likelihood score from 0 to 100 and the reasoning behind the score.

Engagement Score: {{{engagementScore}}}
Behavior Score: {{{behaviorScore}}}
Demographics Score: {{{demographicsScore}}}
Industry: {{{industry}}}
Company Size: {{{companySize}}}
Job Title: {{{jobTitle}}}`,
});

const leadConversionScoringFlow = ai.defineFlow(
  {
    name: 'leadConversionScoringFlow',
    inputSchema: LeadConversionScoringInputSchema,
    outputSchema: LeadConversionScoringOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
