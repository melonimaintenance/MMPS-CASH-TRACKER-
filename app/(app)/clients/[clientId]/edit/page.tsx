import { notFound } from "next/navigation";
import { getClient } from "@/lib/data/clients";
import { ClientForm } from "@/components/clients/ClientForm";

export default async function EditClientPage({ params }: { params: Promise<{ clientId: string }> }) {
  const { clientId } = await params;
  const client = await getClient(clientId);
  if (!client) notFound();

  return (
    <div className="pb-4">
      <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-lime mb-3">Edit client</div>
      <ClientForm client={client} />
    </div>
  );
}
