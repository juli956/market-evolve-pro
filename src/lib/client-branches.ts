import type { Client, Sale } from "./types";
import { computeClientStats, type ClientThresholds } from "./client-frequency";

export function clientSales(sales: Sale[], name: string, branchId?: string): Sale[] {
  const key = name.trim().toLowerCase();
  return sales.filter((sale) => sale.client.trim().toLowerCase() === key &&
    (branchId === undefined || (sale.branchId ?? "") === branchId));
}

export function purchaseGroups(client: Client, sales: Sale[], thresholds: ClientThresholds, now: number) {
  const branches = client.branches ?? [];
  const groups = branches.map((branch) => ({ id: branch.id, name: branch.name }));
  if (!branches.length || clientSales(sales, client.name, "").length > 0) {
    groups.unshift({ id: "", name: branches.length ? "Sin sucursal" : client.name });
  }
  return groups.map((group) => ({ ...group,
    stats: computeClientStats(clientSales(sales, client.name, group.id), client.name, thresholds, now),
  }));
}