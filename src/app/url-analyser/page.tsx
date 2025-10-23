'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Header } from '@/app/components/header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Search, Share2, FileText, Tags, Lightbulb } from 'lucide-react';
import { analyseUrl } from '../actions/analyse-url';
import { UrlAnalyserOutput } from '@/ai/flows/url-analyser-flow';
import { Badge } from '@/components/ui/badge';

export default function UrlAnalyserPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [analysis, setAnalysis] = useState<UrlAnalyserOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleAnalyse = async () => {
    if (!url) {
      setError('Please enter a URL.');
      return;
    }
    setError(null);
    setIsLoading(true);
    setAnalysis(null);
    try {
      const result = await analyseUrl({ url });
      setAnalysis(result);
    } catch (err) {
      setError('Failed to analyse URL. Please check the URL and try again.');
    } finally {
      setIsLoading(false);
    }
  };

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
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Share2 className="h-6 w-6 text-primary" />
                <span>URL Lead Analyzer</span>
              </CardTitle>
              <CardDescription>
                Enter a company's website URL to generate insights and identify potential leads.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  type="url"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAnalyse()}
                  disabled={isLoading}
                />
                <Button onClick={handleAnalyse} disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                  <span className="sr-only md:not-sr-only md:ml-2">
                    {isLoading ? 'Analyzing...' : 'Analyze'}
                  </span>
                </Button>
              </div>
              {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
            </CardContent>
          </Card>

          {analysis && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-6 w-6 text-primary" />
                  <span>Analysis Results</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="flex items-center gap-2 font-semibold">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <span>Summary</span>
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{analysis.summary}</p>
                </div>
                <div>
                  <h3 className="flex items-center gap-2 font-semibold">
                    <Tags className="h-5 w-5 text-muted-foreground" />
                    <span>Keywords</span>
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {analysis.keywords.map((keyword, index) => (
                      <Badge key={index} variant="secondary">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
