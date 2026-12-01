import { describe, expect, test } from "bun:test";
import { clientSales, purchaseGroups } from "../src/lib/client-branches";
import { DEFAULT_THRESHOLDS } from "../src/lib/client-frequency";
import type { Client, Sale } from "../src/lib/types";

const now = Date.UTC(2026, 11, 1);
const client: Client = { id: "client", name: "Empresa", createdAt: "2026-01-01",
  branches: [{ id: "north", name: "Norte" }, { id: "south", name: "Sur" }] };
function sale(id: string, date: string, branchId?: string): Sale {
  return { id, date, client: "Empresa", items: [], total: 100, profit: 20, ...(branchId ? { branchId } : {}) };
}
const sales = [sale("a", "2026-11-01", "north"), sale("b", "2026-11-16", "north"),
  sale("c", "2026-09-01", "south"), sale("d", "2026-09-21", "south"), sale("old", "2026-11-30")];

describe("Sucursales opcionales", () => {
  test("cada sucursal tiene su propia frecuencia y próxima compra", () => {
    const groups = purchaseGroups(client, sales, DEFAULT_THRESHOLDS, now);
    const north = groups.find((g) => g.id === "north")?.stats;
    const south = groups.find((g) => g.id === "south")?.stats;
    expect(north?.frequency).toBe(15);
    expect(north?.nextDate).toBe("2026-12-01");
    expect(north?.status).toBe("upcoming");
    expect(south?.frequency).toBe(20);
    expect(south?.status).toBe("inactive");
  });
  test("ventas antiguas sin sucursal no se asignan ni reactivan otra sucursal", () => {
    expect(clientSales(sales, client.name, "").map((s) => s.id)).toEqual(["old"]);
    expect(clientSales(sales, client.name, "south").map((s) => s.id)).toEqual(["c", "d"]);
  });
  test("un cliente sin sucursales conserva el seguimiento habitual", () => {
    const groups = purchaseGroups({ id: "client", name: "Empresa", createdAt: "2026-01-01" },
      [sale("a", "2026-11-01"), sale("b", "2026-11-16")], DEFAULT_THRESHOLDS, now);
    expect(groups.length).toBe(1);
    expect(groups[0]?.stats.frequency).toBe(15);
  });
  test("reasignar una venta actualiza los historiales sin cambiar sus valores", () => {
    const reassigned = sales.map((s) => s.id === "old" ? { ...s, branchId: "south" } : s);
    expect(clientSales(reassigned, client.name, "south").length).toBe(3);
    expect(clientSales(reassigned, client.name, "").length).toBe(0);
    expect(reassigned.reduce((n, s) => n + s.total, 0)).toBe(500);
    expect(reassigned.reduce((n, s) => n + s.profit, 0)).toBe(100);
  });
  test("sucursales sin ventas no heredan compras de otras sucursales", () => {
    const groups = purchaseGroups(client, [sale("a", "2026-11-01", "north")], DEFAULT_THRESHOLDS, now);
    expect(groups.find((g) => g.id === "south")?.stats.status).toBe("no-sales");
    expect(groups.find((g) => g.id === "south")?.stats.count).toBe(0);
  });
});