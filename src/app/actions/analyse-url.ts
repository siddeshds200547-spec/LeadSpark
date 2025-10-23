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
  } catch (error: any) {
    console.error("Error analysing URL:", error);
    
    // Pass the specific error message from the flow to the UI.
    const errorMessage = error.message || "An error occurred while analyzing the URL. Please try again.";

    // Ensure the returned object matches the schema, even on error
    return {
      totalLeads: 0,
      averageScore: 0,
      hotLeads: 0,
      warmLeads: 0,
      coldLeads: 0,
      conversionInsight: `error: ${errorMessage}`,
      hotLeadAction: '',
      warmLeadAction: '',
      coldLeadAction: '',
    }
  }
}
