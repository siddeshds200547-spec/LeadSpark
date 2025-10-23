'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Header } from '@/app/components/header';
import { Loader2, Users, Target, TrendingUp, Lightbulb, Zap } from 'lucide-react';
import { leads as initialLeads, type Lead } from '@/app/data/leads';
import { DashboardClient } from './components/dashboard-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getConversionInsight } from './actions/get-insight';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [insight, setInsight] = useState<string | null>(null);
  const [isInsightLoading, setIsInsightLoading] = useState(false);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const stats = useMemo(() => {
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
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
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
                <Button size="sm" onClick={handleInsight} disabled={!leads.some(l => l.conversionLikelihood)}>
                  <Zap className="mr-2 h-4 w-4" />
                  Generate Insight
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
        <DashboardClient initialLeads={initialLeads} onLeadsChange={setLeads} />
      </main>
    </div>
  );
}
