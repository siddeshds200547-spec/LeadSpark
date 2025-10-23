import { PlaceHolderImages } from "@/lib/placeholder-images";

export type Lead = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  industry: 'Tech' | 'Healthcare' | 'Finance' | 'Retail' | 'Manufacturing';
  companySize: '1-10' | '11-50' | '51-200' | '201-1000' | '1000+';
  jobTitle: string;
  engagementScore: number;
  behaviorScore: number;
  demographicsScore: number;
  conversionLikelihood?: number;
  reasoning?: string;
};

const avatars = PlaceHolderImages.filter(img => img.id.startsWith('avatar')).map(img => img.imageUrl);

export const leads: Lead[] = [
  {
    id: 'lead-001',
    name: 'Alex Johnson',
    email: 'alex.j@example.com',
    avatar: avatars[0] || 'https://picsum.photos/seed/1/40/40',
    industry: 'Tech',
    companySize: '51-200',
    jobTitle: 'Software Engineer',
    engagementScore: 85,
    behaviorScore: 92,
    demographicsScore: 78,
  },
  {
    id: 'lead-002',
    name: 'Maria Garcia',
    email: 'maria.g@example.com',
    avatar: avatars[1] || 'https://picsum.photos/seed/2/40/40',
    industry: 'Healthcare',
    companySize: '1000+',
    jobTitle: 'Product Manager',
    engagementScore: 95,
    behaviorScore: 88,
    demographicsScore: 91,
  },
  {
    id: 'lead-003',
    name: 'James Smith',
    email: 'james.s@example.com',
    avatar: avatars[2] || 'https://picsum.photos/seed/3/40/40',
    industry: 'Finance',
    companySize: '201-1000',
    jobTitle: 'Financial Analyst',
    engagementScore: 72,
    behaviorScore: 65,
    demographicsScore: 80,
  },
  {
    id: 'lead-004',
    name: 'Patricia Williams',
    email: 'patricia.w@example.com',
    avatar: avatars[3] || 'https://picsum.photos/seed/4/40/40',
    industry: 'Retail',
    companySize: '11-50',
    jobTitle: 'Marketing Coordinator',
    engagementScore: 60,
    behaviorScore: 70,
    demographicsScore: 65,
  },
  {
    id: 'lead-005',
    name: 'Michael Brown',
    email: 'michael.b@example.com',
    avatar: avatars[4] || 'https://picsum.photos/seed/5/40/40',
    industry: 'Manufacturing',
    companySize: '1000+',
    jobTitle: 'Operations Director',
    engagementScore: 88,
    behaviorScore: 75,
    demographicsScore: 85,
  },
  {
    id: 'lead-006',
    name: 'Linda Davis',
    email: 'linda.d@example.com',
    avatar: avatars[5] || 'https://picsum.photos/seed/6/40/40',
    industry: 'Tech',
    companySize: '1-10',
    jobTitle: 'Startup Founder',
    engagementScore: 98,
    behaviorScore: 95,
    demographicsScore: 92,
  },
   {
    id: 'lead-007',
    name: 'Robert Miller',
    email: 'robert.m@example.com',
    avatar: avatars[6] || 'https://picsum.photos/seed/7/40/40',
    industry: 'Healthcare',
    companySize: '51-200',
    jobTitle: 'Clinical Researcher',
    engagementScore: 75,
    behaviorScore: 80,
    demographicsScore: 70,
  },
];
