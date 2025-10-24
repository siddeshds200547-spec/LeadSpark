'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser } from '@/firebase';
import { Header } from '@/app/components/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2, ArrowRight, AlertCircle, Search, Users, Star, Flame, Lightbulb, Thermometer, Snowflake, BarChart, Workflow, PlayCircle, Code } from 'lucide-react';
import { getUrlAnalysis } from '@/app/actions/analyse-url';
import type { UrlAnalyserOutput } from '@/ai/flows/url-analyser-flow';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { useToast } from "@/hooks/use-toast";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

function AnalysisDisplay() {
  const searchParams = useSearchParams();
  const url = searchParams.get('url');
  
  const [analysis, setAnalysis] = useState<UrlAnalyserOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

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

  const handleTriggerAction = (action: string, leadType: string) => {
    toast({
        title: "Action Triggered!",
        description: `Workflow started for ${leadType} leads: "${action}"`,
    });
  };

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
      <div className="animate-in fade-in-50">
        <Card className="mb-6">
            <CardHeader>
                <CardTitle>Analysis Dashboard: <span className="text-primary break-all">{url}</span></CardTitle>
                <CardDescription>
                    AI-generated lead insights and automated action triggers.
                </CardDescription>
            </CardHeader>
             <CardContent>
                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription className="flex items-center gap-2"><Lightbulb className="h-4 w-4" /> Global Conversion Insight</CardDescription>
                        <CardTitle className="text-lg leading-tight pt-1">
                        {analysis.conversionInsight}
                        </CardTitle>
                    </CardHeader>
                </Card>
            </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 grid gap-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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
                </div>
                <Card>
                    <CardHeader>
                         <CardTitle>Automated Actions</CardTitle>
                        <CardDescription>Trigger workflows based on lead segment.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        <Card className="bg-destructive/5 border-destructive/20">
                             <CardHeader className="flex flex-row items-center gap-4">
                                <div className="flex-shrink-0"><Flame className="h-6 w-6 text-destructive" /></div>
                                <div className="flex-grow">
                                    <CardTitle className="text-base">Hot Leads ({analysis.hotLeads})</CardTitle>
                                    <CardDescription className="text-destructive">{analysis.hotLeadAction}</CardDescription>
                                </div>
                             </CardHeader>
                             <CardFooter>
                                <Button size="sm" variant="destructive" onClick={() => handleTriggerAction(analysis.hotLeadAction, 'Hot')}>
                                    <PlayCircle className="mr-2 h-4 w-4" />
                                    Trigger Action
                                </Button>
                             </CardFooter>
                        </Card>
                         <Card className="bg-primary/5 border-primary/20">
                             <CardHeader className="flex flex-row items-center gap-4">
                                <div className="flex-shrink-0"><Thermometer className="h-6 w-6 text-primary" /></div>
                                <div className="flex-grow">
                                    <CardTitle className="text-base">Warm Leads ({analysis.warmLeads})</CardTitle>
                                    <CardDescription className="text-primary">{analysis.warmLeadAction}</CardDescription>
                                </div>
                             </CardHeader>
                              <CardFooter>
                                <Button size="sm" onClick={() => handleTriggerAction(analysis.warmLeadAction, 'Warm')}>
                                    <PlayCircle className="mr-2 h-4 w-4" />
                                    Trigger Action
                                </Button>
                             </CardFooter>
                        </Card>
                         <Card>
                             <CardHeader className="flex flex-row items-center gap-4">
                                <div className="flex-shrink-0"><Snowflake className="h-6 w-6 text-muted-foreground" /></div>
                                <div className="flex-grow">
                                    <CardTitle className="text-base">Cold Leads ({analysis.coldLeads})</CardTitle>
                                    <CardDescription>{analysis.coldLeadAction}</CardDescription>
                                </div>
                             </CardHeader>
                             <CardFooter>
                                <Button size="sm" variant="secondary" onClick={() => handleTriggerAction(analysis.coldLeadAction, 'Cold')}>
                                    <PlayCircle className="mr-2 h-4 w-4" />
                                    Trigger Action
                                </Button>
                             </CardFooter>
                        </Card>
                    </CardContent>
                </Card>

            </div>
            <div className="lg:col-span-1 flex flex-col gap-6">
                 <Card>
                    <CardHeader>
                        <CardTitle>Lead Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[200px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <RechartsBarChart data={chartData} layout="vertical" margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} stroke="#888888" fontSize={12} width={50}/>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: 'hsl(var(--background))',
                                            borderColor: 'hsl(var(--border))',
                                            color: 'hsl(var(--foreground))',
                                            borderRadius: 'var(--radius)',
                                        }}
                                        cursor={{fill: 'hsl(var(--accent))', fillOpacity: 0.1}}
                                    />
                                    <Bar dataKey="count" radius={[0, 4, 4, 0]} />
                                </RechartsBarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <Accordion type="single" collapsible>
                      <AccordionItem value="item-1" className="border-none">
                        <AccordionTrigger className="p-6">
                          <div className="flex items-center gap-2">
                             <Code className="h-5 w-5" />
                            <span className="font-semibold">Raw AI Output</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="p-6 pt-0">
                          <pre className="bg-muted text-muted-foreground p-4 rounded-lg text-xs overflow-x-auto">
                            {JSON.stringify(analysis, null, 2)}
                          </pre>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                </Card>
            </div>
        </div>

        <Button asChild variant="secondary" className="mt-6">
            <Link href="/url-analyser">
            <Search className="mr-2 h-4 w-4" />
            Analyze Another URL
        </Link>
        </Button>
      </div>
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
        <div className="container mx-auto max-w-6xl py-8 px-4">
          <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin text-primary" />}>
            <AnalysisDisplay />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
