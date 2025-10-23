'use server';

import { 
  analyseUrl, 
  type UrlAnalyserInput,
  type UrlAnalyserOutput 
} from "@/ai/flows/url-analyser-flow";

export async function getUrlAnalysis(input: UrlAnalyserInput): Promise<UrlAnalyserOutput> {
  try {
    const result = await analyseUrl(input);
    return result;
  } catch (error) {
    console.error("Error analysing URL:", error);
    return {
      leadPotential: {
        overallScore: 0,
        conversionProbability: 0,
      },
      recommendedAction: "An error occurred while analyzing the URL. Please try again.",
      painPoints: [],
      technologyStack: [],
    }
  }
}
