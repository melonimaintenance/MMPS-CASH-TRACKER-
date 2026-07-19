import { ClientForm } from "@/components/clients/ClientForm";

export default function NewClientPage() {
  return (
    <div className="pb-4">
      <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-lime mb-3">Add client</div>
      <ClientForm />
    </div>
  );
}
