'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@/firebase';
import { Header } from '@/app/components/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowRight, AlertCircle, Search } from 'lucide-react';
import { getUrlAnalysis } from '@/app/actions/analyse-url';
import type { UrlAnalyserOutput } from '@/ai/flows/url-analyser-flow';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

function AnalysisDisplay() {
  const searchParams = useSearchParams();
  const url = searchParams.get('url');
  
  const [analysis, setAnalysis] = useState<UrlAnalyserOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (url) {
      setIsLoading(true);
      setError(null);
      
      const performAnalysis = async () => {
        try {
          const result = await getUrlAnalysis({ url });
          if (result.recommendedAction.includes('error')) {
            setError(result.recommendedAction);
            setAnalysis(null);
          } else {
            setAnalysis(result);
          }
        } catch (e) {
          setError('An unexpected error occurred during analysis.');
        } finally {
          setIsLoading(false);
        }
      };

      performAnalysis();
    } else {
      setError('No URL provided for analysis.');
      setIsLoading(false);
    }
  }, [url]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card p-12 text-center shadow-sm">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-lg font-medium text-foreground">AI is analyzing {url}...</p>
        <p className="text-muted-foreground">This may take a moment.</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive bg-destructive/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            Analysis Failed
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-destructive">{error}</p>
          <Button asChild variant="link" className="px-0">
             <Link href="/url-analyser">Try another URL</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (analysis) {
    return (
      <Card className="shadow-sm animate-in fade-in-50">
        <CardHeader>
          <CardTitle>Analysis for: <span className="text-primary">{url}</span></CardTitle>
          <CardDescription>
            AI-generated insights for the submitted URL.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Lead Potential Score</CardDescription>
                <CardTitle className="text-4xl">{analysis.leadPotential.overallScore}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xs text-muted-foreground">
                  Conversion Probability: {analysis.leadPotential.conversionProbability}%
                </div>
              </CardContent>
            </Card>
             <Card>
              <CardHeader className="pb-2">
                <CardDescription>Recommended Action</CardDescription>
                <CardTitle className="text-lg leading-tight flex items-start gap-2 pt-2">
                  <ArrowRight className="h-5 w-5 text-primary flex-shrink-0 mt-1" /> 
                  <span>{analysis.recommendedAction}</span>
                </CardTitle>
              </CardHeader>
            </Card>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Identified Pain Points</h3>
            <div className="flex flex-wrap gap-2">
              {analysis.painPoints.length > 0 ? analysis.painPoints.map((point, i) => (
                <Badge key={i} variant="secondary">{point}</Badge>
              )) : <p className="text-sm text-muted-foreground">No specific pain points identified.</p>}
            </div>
          </div>
          <div>
             <h3 className="text-lg font-semibold mb-2">Technology Stack</h3>
             <div className="flex flex-wrap gap-2">
              {analysis.technologyStack.length > 0 ? analysis.technologyStack.map((tech, i) => (
                <Badge key={i} variant="outline">{tech}</Badge>
              )) : <p className="text-sm text-muted-foreground">No technologies identified.</p>}
            </div>
          </div>
           <Button asChild variant="secondary" className="mt-4">
             <Link href="/url-analyser">
                <Search className="mr-2 h-4 w-4" />
                Analyze Another URL
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return null;
}

export default function AnalysisPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1 bg-muted/20">
        <div className="container mx-auto max-w-4xl py-8 px-4">
          <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin text-primary" />}>
            <AnalysisDisplay />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
