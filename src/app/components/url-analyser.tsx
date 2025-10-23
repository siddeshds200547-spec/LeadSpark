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
import { Loader2, Search, Users, Target, TrendingUp, Lightbulb, Zap, Briefcase, Wrench, Siren, BrainCircuit } from 'lucide-react';
import { getUrlAnalysis } from '@/app/actions/analyse-url';
import type { UrlAnalyserOutput } from '@/ai/flows/url-analyser-flow';
import { leads as initialLeads, type Lead } from '@/app/data/leads';
import { getConversionInsight } from '@/app/actions/get-insight';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const formSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL." }),
});

const CHART_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];


export function UrlAnalyser() {
  const [analysis, setAnalysis] = React.useState<UrlAnalyserOutput | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const router = useRouter();

  // State for dashboard stats
  const [leads, setLeads] = React.useState<Lead[]>(initialLeads);
  const [insight, setInsight] = React.useState<string | null>(null);
  const [isInsightLoading, setIsInsightLoading] = React.useState(false);

  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
  }, []);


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
  
  const leadScoreDistribution = React.useMemo(() => {
    const scoredLeads = leads.filter(lead => lead.conversionLikelihood !== undefined);
    const bins = [
        { name: '0-20', count: 0 },
        { name: '21-40', count: 0 },
        { name: '41-60', count: 0 },
        { name: '61-80', count: 0 },
        { name: '81-100', count: 0 },
    ];
    scoredLeads.forEach(lead => {
        const score = lead.conversionLikelihood!;
        if (score <= 20) bins[0].count++;
        else if (score <= 40) bins[1].count++;
        else if (score <= 60) bins[2].count++;
        else if (score <= 80) bins[3].count++;
        else bins[4].count++;
    });
    return bins;
  }, [leads]);

  const leadStatusDistribution = React.useMemo(() => {
    const scoredLeads = leads.filter(lead => lead.conversionLikelihood !== undefined);
    const statuses = { Hot: 0, Warm: 0, Cold: 0 };
    scoredLeads.forEach(lead => {
        const score = lead.conversionLikelihood!;
        if (score >= 75) statuses.Hot++;
        else if (score >= 40) statuses.Warm++;
        else statuses.Cold++;
    });
    return [
        { name: 'Hot', value: statuses.Hot },
        { name: 'Warm', value: statuses.Warm },
        { name: 'Cold', value: statuses.Cold },
    ];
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
            Enter a URL to get an AI-powered analysis of the company and its potential as a lead.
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
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Lead Statistics</CardTitle>
            </CardHeader>
            <CardContent>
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
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
                <CardTitle>AI Analysis Results</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                           <Briefcase className="h-5 w-5 text-primary mr-3" />
                           <CardTitle className="text-lg">Lead Potential</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-muted-foreground">Overall Score</p>
                                <p className="text-3xl font-bold">{analysis.overallScore}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Conversion Probability</p>
                                <p className="text-3xl font-bold">{analysis.conversionProbability}%</p>
                            </div>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                           <BrainCircuit className="h-5 w-5 text-primary mr-3" />
                           <CardTitle className="text-lg">Recommended Action</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm">{analysis.recommendedAction}</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                           <Siren className="h-5 w-5 text-primary mr-3" />
                           <CardTitle className="text-lg">Identified Pain Points</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="list-disc space-y-1 pl-5">
                                {analysis.identifiedPainPoints.map((point, index) => (
                                    <li key={index} className="text-sm">{point}</li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                           <Wrench className="h-5 w-5 text-primary mr-3" />
                           <CardTitle className="text-lg">Technology Stack</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-wrap gap-2">
                           {analysis.technologyStack.map((tech, index) => (
                                <Badge key={index} variant="secondary">{tech}</Badge>
                            ))}
                        </CardContent>
                    </Card>
                </div>
                 <div className="space-y-4">
                  {isClient && (
                    <>
                      <Card>
                          <CardHeader>
                              <CardTitle>ML Lead Score Distribution</CardTitle>
                          </CardHeader>
                          <CardContent className="h-[250px] w-full">
                            <ResponsiveContainer>
                                  <BarChart data={leadScoreDistribution}>
                                      <CartesianGrid strokeDasharray="3 3" />
                                      <XAxis dataKey="name" />
                                      <YAxis />
                                      <Tooltip />
                                      <Bar dataKey="count" fill="#8884d8" />
                                  </BarChart>
                              </ResponsiveContainer>
                          </CardContent>
                      </Card>
                      <Card>
                          <CardHeader>
                              <CardTitle>Lead Status Distribution</CardTitle>
                          </CardHeader>
                          <CardContent className="h-[250px] w-full">
                            <ResponsiveContainer>
                                  <PieChart>
                                      <Pie data={leadStatusDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                          {leadStatusDistribution.map((entry, index) => (
                                              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                          ))}
                                      </Pie>
                                      <Tooltip />
                                      <Legend />
                                  </PieChart>
                              </ResponsiveContainer>
                          </CardContent>
                      </Card>
                    </>
                  )}
                </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
