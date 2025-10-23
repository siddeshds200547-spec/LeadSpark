import { leads } from '@/app/data/leads';
import { DashboardClient } from '@/app/components/dashboard-client';
import { Header } from '@/app/components/header';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <DashboardClient initialLeads={leads} />
      </main>
    </div>
  );
}
