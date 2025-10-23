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
      totalLeads: 0,
      averageScore: 0,
      hotLeads: 0,
      warmLeads: 0,
      coldLeads: 0,
      conversionInsight: "An error occurred while analyzing the URL. Please try again.",
    }
  }
}
