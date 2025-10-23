'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@/firebase';
import { Header } from '@/app/components/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowRight, AlertCircle, Search, Users, Star, Flame, Lightbulb, Thermometer, Snowflake, BarChart } from 'lucide-react';
import { getUrlAnalysis } from '@/app/actions/analyse-url';
import type { UrlAnalyserOutput } from '@/ai/flows/url-analyser-flow';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';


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
          if (result.conversionInsight.startsWith('error: ')) {
            setError(result.conversionInsight.replace('error: ', ''));
            setAnalysis(null);
          } else {
            setAnalysis(result);
          }
        } catch (e: any) {
          setError(e.message || 'An unexpected error occurred during analysis.');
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

  const chartData = analysis ? [
    { name: 'Hot', count: analysis.hotLeads, fill: 'hsl(var(--destructive))' },
    { name: 'Warm', count: analysis.warmLeads, fill: 'hsl(var(--primary))' },
    { name: 'Cold', count: analysis.coldLeads, fill: 'hsl(var(--muted-foreground))' },
  ] : [];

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
          <Button asChild variant="link" className="px-0 mt-2">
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
          <CardTitle>Analysis Dashboard: <span className="text-primary">{url}</span></CardTitle>
          <CardDescription>
            AI-generated lead insights for the submitted URL.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
             <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analysis.totalLeads}</div>
                <p className="text-xs text-muted-foreground">Estimated potential contacts</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analysis.averageScore}/100</div>
                 <p className="text-xs text-muted-foreground">Overall lead quality</p>
              </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Lead Distribution</CardTitle>
                    <BarChart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="h-[100px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <RechartsBarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'hsl(var(--background))',
                                        borderColor: 'hsl(var(--border))',
                                        color: 'hsl(var(--foreground))',
                                        borderRadius: 'var(--radius)',
                                    }}
                                    cursor={{fill: 'hsl(var(--accent))', opacity: 0.1}}
                                />
                                <Bar dataKey="count" radius={[4, 4, 0, 0]} />
                            </RechartsBarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
          </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Hot Leads</CardTitle>
                        <Flame className="h-4 w-4 text-destructive" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-destructive">{analysis.hotLeads}</div>
                        <p className="text-xs text-muted-foreground">High-priority contacts</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Warm Leads</CardTitle>
                        <Thermometer className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">{analysis.warmLeads}</div>
                        <p className="text-xs text-muted-foreground">Medium-priority contacts</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Cold Leads</CardTitle>
                        <Snowflake className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-muted-foreground">{analysis.coldLeads}</div>
                        <p className="text-xs text-muted-foreground">Low-priority contacts</p>
                    </CardContent>
                </Card>
            </div>
          <Card>
            <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2"><Lightbulb className="h-4 w-4" /> Conversion Insight</CardDescription>
                <CardTitle className="text-lg leading-tight pt-1">
                  {analysis.conversionInsight}
                </CardTitle>
              </CardHeader>
          </Card>
          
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
