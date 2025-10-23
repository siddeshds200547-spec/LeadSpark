'use server';

import {
  generateConversionInsight,
  type ConversionInsightInput,
  type ConversionInsightOutput,
} from '@/ai/flows/conversion-insight-flow';

export async function getConversionInsight(input: ConversionInsightInput): Promise<ConversionInsightOutput> {
  try {
    const result = await generateConversionInsight(input);
    return result;
  } catch (error) {
    console.error("Error generating insight:", error);
    return {
      insight: "An error occurred while generating conversion insights. Please try again."
    }
  }
}
