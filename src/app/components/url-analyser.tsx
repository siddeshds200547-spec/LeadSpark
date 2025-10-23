'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { Loader2, Search, LayoutDashboard, Users, Target, TrendingUp, Lightbulb, Zap } from 'lucide-react';
import { getUrlAnalysis } from '@/app/actions/analyse-url';
import type { UrlAnalyserOutput } from '@/ai/flows/url-analyser-flow';
import { leads as initialLeads, type Lead } from '@/app/data/leads';
import { getConversionInsight } from '@/app/actions/get-insight';

const formSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL." }),
});

export function UrlAnalyser() {
  const [analysis, setAnalysis] = React.useState<UrlAnalyserOutput | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const router = useRouter();

  // State for dashboard stats
  const [leads, setLeads] = React.useState<Lead[]>(initialLeads);
  const [insight, setInsight] = React.useState<string | null>(null);
  const [isInsightLoading, setIsInsightLoading] = React.useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: "",
    },
  });

  const stats = React.useMemo(() => {
    const scoredLeads = leads.filter(lead => lead.conversionLikelihood !== undefined);
    const totalLeads = leads.length;
    const hotLeads = scoredLeads.filter(lead => lead.conversionLikelihood! >= 75).length;
    const averageScore = scoredLeads.length > 0
      ? Math.round(scoredLeads.reduce((acc, lead) => acc + lead.conversionLikelihood!, 0) / scoredLeads.length)
      : 0;
    
    return { totalLeads, hotLeads, averageScore };
  }, [leads]);

  const handleInsight = async () => {
    setIsInsightLoading(true);
    setInsight(null);
    const scoredLeads = leads.filter(lead => lead.conversionLikelihood !== undefined);
    if (scoredLeads.length === 0) {
      setInsight("Score some leads first to generate an insight.");
      setIsInsightLoading(false);
      return;
    }
    const result = await getConversionInsight({ leads: scoredLeads });
    setInsight(result.insight);
    setIsInsightLoading(false);
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setAnalysis(null);
    const result = await getUrlAnalysis(values);
    setAnalysis(result);
    setIsLoading(false);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>URL Analyser</CardTitle>
          <CardDescription>
            Enter a URL to get an AI-powered summary and keyword analysis of its content.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-4">
              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem className="flex-grow">
                    <FormLabel className="sr-only">URL</FormLabel>

                    <FormControl>
                      <Input placeholder="https://example.com" {...field} />
                    </FormControl>
                    <FormMessage className="mt-2" />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Search className="mr-2 h-4 w-4" />
                )}
                Analyse
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoading && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="ml-4 text-muted-foreground">Analysing URL...</p>
            </div>
          </CardContent>
        </Card>
      )}

      {analysis && (
        <Card>
          <CardHeader>
            <CardTitle>Analysis Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalLeads}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.averageScore}%</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Hot Leads</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">+{stats.hotLeads}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Conversion Insight</CardTitle>
                  <Lightbulb className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {isInsightLoading ? (
                    <div className="flex items-center space-x-2">
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                      <span className="text-sm text-muted-foreground">Generating...</span>
                    </div>
                  ) : insight ? (
                    <p className="text-xs text-muted-foreground">{insight}</p>
                  ) : (
                    <Button size="sm" onClick={handleInsight} disabled={isInsightLoading}>
                      <Zap className="mr-2 h-4 w-4" />
                      Generate Insight
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>
            <div className="space-y-4">
                <div>
                <h3 className="font-semibold mb-2">Summary</h3>
                <p className="text-sm text-muted-foreground">{analysis.summary}</p>
                </div>
                <div>
                <h3 className="font-semibold mb-2">Keywords</h3>
                <div className="flex flex-wrap gap-2">
                    {analysis.keywords.map((keyword, index) => (
                    <Badge key={index} variant="secondary">
                        {keyword}
                    </Badge>
                    ))}
                </div>
                </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={() => router.push('/')}>
              <LayoutDashboard className="mr-2 h-4 w-4" />
              View Dashboard
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
