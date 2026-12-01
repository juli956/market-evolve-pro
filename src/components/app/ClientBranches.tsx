import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";
import { clientSales } from "@/lib/client-branches";
import type { Client } from "@/lib/types";
import { toast } from "sonner";

export function ClientBranches({ client }: { client: Client }) {
  const updateClient = useStore((s) => s.updateClient);
  const sales = useStore((s) => s.sales);
  const [name, setName] = useState("");
  const [edits, setEdits] = useState<Record<string, string>>({});
  const branches = client.branches ?? [];
  function save(id?: string) {
    const value = (id ? edits[id] ?? branches.find((b) => b.id === id)?.name ?? "" : name).trim();
    if (!value) { toast.error("Ingresá el nombre de la sucursal"); return; }
    if (branches.some((b) => b.id !== id && b.name.trim().toLowerCase() === value.toLowerCase())) {
      toast.error("Ya existe una sucursal con ese nombre"); return;
    }
    updateClient(client.id, { branches: id ? branches.map((b) => b.id === id ? { ...b, name: value } : b)
      : [...branches, { id: crypto.randomUUID(), name: value }] });
    setName("");
    toast.success("Sucursal guardada");
  }
  return <section className="space-y-2 border-t pt-3">
    <h4 className="text-sm font-semibold">Sucursales (opcional)</h4>
    {branches.map((branch) => {
      const hasSales = clientSales(sales, client.name, branch.id).length > 0;
      return <div key={branch.id} className="flex items-center gap-2">
        <Input aria-label={`Nombre de sucursal ${branch.name}`} value={edits[branch.id] ?? branch.name}
          onChange={(e) => setEdits((values) => ({ ...values, [branch.id]: e.target.value }))} />
        <Button size="icon" variant="outline" title="Guardar nombre" aria-label={`Guardar sucursal ${branch.name}`} onClick={() => save(branch.id)}><Save className="h-4 w-4" /></Button>
        <Button size="icon" variant="outline" disabled={hasSales} title={hasSales ? "Reasigná sus ventas antes de eliminarla" : "Eliminar sucursal"}
          aria-label={`Eliminar sucursal ${branch.name}`} onClick={() => updateClient(client.id, { branches: branches.filter((b) => b.id !== branch.id) })}><Trash2 className="h-4 w-4" /></Button>
      </div>;
    })}
    <div className="flex gap-2">
      <Input aria-label="Nueva sucursal" placeholder="Nombre de la nueva sucursal" value={name} onChange={(e) => setName(e.target.value)} />
      <Button size="icon" title="Agregar sucursal" aria-label="Agregar sucursal" onClick={() => save()}><Plus className="h-4 w-4" /></Button>
    </div>
  </section>;
}