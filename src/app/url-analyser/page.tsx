'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Header } from '@/app/components/header';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Search, ArrowRight, CheckCircle, AlertCircle, BarChart, PieChart } from 'lucide-react';
import { getUrlAnalysis } from '@/app/actions/analyse-url';
import type { UrlAnalyserOutput } from '@/ai/flows/url-analyser-flow';
import { Badge } from '@/components/ui/badge';

const formSchema = z.object({
  url: z.string().url({ message: 'Please enter a valid URL.' }),
});

export default function UrlAnalyserPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [analysis, setAnalysis] = useState<UrlAnalyserOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setAnalysis(null);
    setError(null);
    
    try {
      const result = await getUrlAnalysis({ url: values.url });
      if (result.recommendedAction.includes('error')) {
        setError(result.recommendedAction);
        setAnalysis(null);
      } else {
        setAnalysis(result);
      }
    } catch (e) {
      setError('An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }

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
          <Card className="mb-8 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Search className="h-6 w-6 text-primary" />
                AI-Powered URL Analyzer
              </CardTitle>
              <CardDescription>
                Enter a company website to analyze its potential as a lead. The AI will assess its content, technology, and more.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-2">
                  <FormField
                    control={form.control}
                    name="url"
                    render={({ field }) => (
                      <FormItem className="flex-grow">
                        <FormControl>
                          <Input placeholder="https://example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      'Analyze'
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {isLoading && (
             <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card p-12 text-center shadow-sm">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4 text-lg font-medium text-foreground">AI is analyzing the URL...</p>
                <p className="text-muted-foreground">This may take a moment.</p>
            </div>
          )}

          {error && (
            <Card className="border-destructive bg-destructive/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  Analysis Failed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-destructive">{error}</p>
              </CardContent>
            </Card>
          )}

          {analysis && (
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Analysis Results</CardTitle>
                        <CardDescription>AI-generated insights based on the website content.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card className="bg-muted/30">
                                <CardHeader>
                                    <CardTitle className="text-lg">Lead Potential</CardTitle>
                                </CardHeader>
                                <CardContent className="flex items-center justify-around">
                                    <div className="text-center">
                                        <p className="text-4xl font-bold text-primary">{analysis.leadPotential.overallScore}</p>
                                        <p className="text-sm text-muted-foreground">Overall Score</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-4xl font-bold text-primary">{analysis.leadPotential.conversionProbability}%</p>
                                        <p className="text-sm text-muted-foreground">Conversion Probability</p>
                                    </div>
                                </CardContent>
                            </Card>
                             <Card className="bg-muted/30">
                                <CardHeader>
                                    <CardTitle className="text-lg">Recommended Action</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="flex items-start gap-2">
                                        <ArrowRight className="h-5 w-5 flex-shrink-0 text-accent mt-1" />
                                        <span className="font-medium text-foreground">{analysis.recommendedAction}</span>
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                         <div>
                            <h3 className="text-lg font-semibold mb-2">Identified Pain Points</h3>
                             <div className="flex flex-wrap gap-2">
                                {analysis.painPoints.map((point, index) => (
                                    <Badge key={index} variant="secondary" className="text-sm">{point}</Badge>
                                ))}
                            </div>
                        </div>
                         <div>
                            <h3 className="text-lg font-semibold mb-2">Technology Stack</h3>
                             <div className="flex flex-wrap gap-2">
                                {analysis.technologyStack.map((tech, index) => (
                                    <Badge key={index} variant="outline" className="text-sm">{tech}</Badge>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
