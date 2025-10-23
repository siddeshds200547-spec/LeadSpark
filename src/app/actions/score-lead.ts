'use server';

import { 
  leadConversionScoring, 
  type LeadConversionScoringInput,
  type LeadConversionScoringOutput 
} from "@/ai/flows/lead-conversion-scoring";

export async function getLeadScore(input: LeadConversionScoringInput): Promise<LeadConversionScoringOutput> {
  try {
    const result = await leadConversionScoring(input);
    return result;
  } catch (error) {
    console.error("Error scoring lead:", error);
    return {
      conversionLikelihood: 0,
      reasoning: "An error occurred while scoring the lead. Please try again."
    }
  }
}
