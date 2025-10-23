'use server';

import {
  urlAnalyser,
  type UrlAnalyserInput,
  type UrlAnalyserOutput,
} from '@/ai/flows/url-analyser-flow';

export async function analyseUrl(input: UrlAnalyserInput): Promise<UrlAnalyserOutput> {
  try {
    const result = await urlAnalyser(input);
    return result;
  } catch (error) {
    console.error('Error analysing URL:', error);
    return {
      summary: 'An error occurred while analyzing the URL. Please try again.',
      keywords: [],
    };
  }
}
