import Link from "next/link";
import { getClients } from "@/lib/data/clients";
import { getJobFinancials } from "@/lib/data/jobs";
import { ClientList } from "@/components/clients/ClientList";
import { Button } from "@/components/ui/Button";

export default async function ClientsPage() {
  const [clients, jobs] = await Promise.all([getClients(), getJobFinancials()]);

  return (
    <div className="pb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-lime">Clients</div>
        <Link href="/clients/new">
          <Button variant="green" className="py-1.5 px-3 text-xs">
            + Add client
          </Button>
        </Link>
      </div>
      <ClientList clients={clients} jobs={jobs} />
    </div>
  );
}
