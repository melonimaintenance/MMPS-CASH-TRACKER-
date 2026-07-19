import { getClients } from "@/lib/data/clients";
import { ImportFlow } from "@/components/import/ImportFlow";

export default async function ImportPage() {
  const clients = await getClients();

  return (
    <div className="pb-4">
      <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-lime mb-3">Import old job history</div>
      <ImportFlow existingClients={clients} />
    </div>
  );
}
