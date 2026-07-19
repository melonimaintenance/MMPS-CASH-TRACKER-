"use server";

import { revalidatePath } from "next/cache";
import { createClient as createSupabaseClient } from "@/lib/supabase/server";
import type { Client } from "@/lib/types/domain";
import type { ClientRow } from "@/lib/types/database";

function toClient(row: ClientRow): Client {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    notes: row.notes,
  };
}

export async function getClients(): Promise<Client[]> {
  const supabase = await createSupabaseClient();
  const { data, error } = await supabase.from("clients").select("*").order("name");
  if (error) throw new Error(error.message);
  return (data ?? []).map(toClient);
}

export async function getClient(id: string): Promise<Client | null> {
  const supabase = await createSupabaseClient();
  const { data, error } = await supabase.from("clients").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toClient(data) : null;
}

export async function searchClients(query: string): Promise<Client[]> {
  const supabase = await createSupabaseClient();
  let builder = supabase.from("clients").select("*").order("name").limit(20);
  if (query.trim()) {
    builder = builder.ilike("name", `%${query.trim()}%`);
  }
  const { data, error } = await builder;
  if (error) throw new Error(error.message);
  return (data ?? []).map(toClient);
}

export interface ClientInput {
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  notes?: string | null;
}

export async function createClientRecord(input: ClientInput): Promise<Client> {
  const supabase = await createSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in.");

  const { data, error } = await supabase
    .from("clients")
    .insert({
      user_id: user.id,
      name: input.name.trim(),
      email: input.email || null,
      phone: input.phone || null,
      address: input.address || null,
      notes: input.notes || null,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/clients");
  return toClient(data);
}

export async function updateClientRecord(id: string, input: ClientInput): Promise<void> {
  const supabase = await createSupabaseClient();
  const { error } = await supabase
    .from("clients")
    .update({
      name: input.name.trim(),
      email: input.email || null,
      phone: input.phone || null,
      address: input.address || null,
      notes: input.notes || null,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/clients");
  revalidatePath(`/clients/${id}`);
}

// Finds an existing client by exact (case-insensitive) name, or creates one.
// Used by the legacy-data importer to map free-text `desc` values onto real
// client records.
export async function findOrCreateClientByName(name: string): Promise<Client> {
  const supabase = await createSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in.");

  const trimmed = name.trim() || "Unspecified";
  const { data: existing, error: findError } = await supabase
    .from("clients")
    .select("*")
    .ilike("name", trimmed)
    .limit(1)
    .maybeSingle();
  if (findError) throw new Error(findError.message);
  if (existing) return toClient(existing);

  return createClientRecord({ name: trimmed });
}
