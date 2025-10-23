'use client';

import * as React from 'react';
import Image from 'next/image';
import { 
  ArrowUpDown, 
  MoreHorizontal, 
  Loader2, 
  Mail, 
  Megaphone,
  Bell,
  Sparkles,
  Info
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import type { Lead } from '@/app/data/leads';
import { getLeadScore } from '@/app/actions/score-lead';

type DashboardClientProps = {
  initialLeads: Lead[];
  onLeadsChange: (leads: Lead[]) => void;
};

export function DashboardClient({ initialLeads, onLeadsChange }: DashboardClientProps) {
  const [leads, setLeads] = React.useState<Lead[]>(initialLeads);
  const [loadingStates, setLoadingStates] = React.useState<Record<string, boolean>>({});
  const { toast } = useToast();

  const handleScoreLead = async (leadId: string) => {
    setLoadingStates(prev => ({ ...prev, [leadId]: true }));
    const leadToScore = leads.find(l => l.id === leadId);

    if (leadToScore) {
      const scoreResult = await getLeadScore({
        engagementScore: leadToScore.engagementScore,
        behaviorScore: leadToScore.behaviorScore,
        demographicsScore: leadToScore.demographicsScore,
        industry: leadToScore.industry,
        companySize: leadToScore.companySize,
        jobTitle: leadToScore.jobTitle,
      });

      const updatedLeads = leads.map(l =>
        l.id === leadId
          ? { ...l, conversionLikelihood: scoreResult.conversionLikelihood, reasoning: scoreResult.reasoning }
          : l
      );
      setLeads(updatedLeads);
      onLeadsChange(updatedLeads);
    }
    
    setLoadingStates(prev => ({ ...prev, [leadId]: false }));
  };

  const handleTriggerAction = (leadName: string, action: string) => {
    let icon;
    if (action.includes('Email')) icon = <Mail className="h-5 w-5 text-primary" />;
    if (action.includes('Sales')) icon = <Bell className="h-5 w-5 text-primary" />;
    if (action.includes('Campaign')) icon = <Megaphone className="h-5 w-5 text-primary" />;

    toast({
      title: "Action Triggered",
      description: `${action} for ${leadName} has been initiated.`,
      action: icon ? <div className="p-1">{icon}</div> : undefined,
    });
  };

  return (
    <TooltipProvider>
      <Card>
        <CardHeader>
          <CardTitle>Leads Dashboard</CardTitle>
          <CardDescription>
            Analyze and score leads to predict conversion likelihood and trigger automated workflows.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[250px]">Lead</TableHead>
                  <TableHead className="hidden md:table-cell min-w-[150px]">Details</TableHead>
                  <TableHead className="hidden lg:table-cell min-w-[200px]">Base Scores</TableHead>
                  <TableHead className="min-w-[250px]">
                    <div className="flex items-center gap-2">
                      Conversion Likelihood
                      <Button variant="ghost" size="icon" className="h-6 w-6">
                        <ArrowUpDown className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Image
                          src={lead.avatar}
                          alt={lead.name}
                          width={40}
                          height={40}
                          className="rounded-full"
                          data-ai-hint="person face"
                        />
                        <div>
                          <div className="font-medium text-foreground">{lead.name}</div>
                          <div className="text-sm text-muted-foreground">{lead.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="font-medium text-foreground">{lead.industry}</div>
                      <div className="text-sm text-muted-foreground">
                        {lead.companySize} employees
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="flex gap-1.5 flex-wrap">
                        <Badge variant="secondary">E: {lead.engagementScore}</Badge>
                        <Badge variant="secondary">B: {lead.behaviorScore}</Badge>
                        <Badge variant="secondary">D: {lead.demographicsScore}</Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      {loadingStates[lead.id] ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="h-5 w-5 animate-spin text-primary" />
                          <span className="text-muted-foreground">Scoring...</span>
                        </div>
                      ) : lead.conversionLikelihood !== undefined ? (
                        <div className="flex items-center gap-2">
                          <Progress value={lead.conversionLikelihood} className="w-28" />
                          <span className="font-semibold text-foreground w-12 text-right">{lead.conversionLikelihood}%</span>
                          {lead.reasoning && (
                            <Tooltip delayDuration={300}>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-6 w-6">
                                  <Info className="h-4 w-4 text-muted-foreground"/>
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs" side="top">
                                <p className="font-semibold text-foreground">AI Reasoning</p>
                                <p className="text-muted-foreground">{lead.reasoning}</p>
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                      ) : (
                        <Button variant="outline" size="sm" onClick={() => handleScoreLead(lead.id)}>
                          <Sparkles className="mr-2 h-4 w-4 text-primary" />
                          Score Lead
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleTriggerAction(lead.name, 'Email Sequence')}>
                            <Mail className="mr-2 h-4 w-4" />
                            <span>Trigger Email</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTriggerAction(lead.name, 'Notify Sales Team')}>
                            <Bell className="mr-2 h-4 w-4" />
                            <span>Notify Sales</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleTriggerAction(lead.name, 'Ad Campaign')}>
                            <Megaphone className="mr-2 h-4 w-4" />
                            <span>Add to Campaign</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
