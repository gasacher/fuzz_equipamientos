import { PendingDesk } from "@/components/PendingDesk";
import { listManualPending } from "@/lib/manual-pending";
import { prisma } from "@/lib/prisma";
import { workingInventoryWhere } from "@/lib/working-inventory";

export default async function AdminPendientesPage() {
  const [instruments, items] = await Promise.all([
    prisma.instrument.findMany({
      where: workingInventoryWhere,
      orderBy: { titulo: "asc" },
      select: { id: true, titulo: true },
    }),
    Promise.resolve(listManualPending()),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="fuzz-title text-2xl text-white md:text-3xl">Pendientes</h1>
        <p className="mt-1 text-sm text-[#9c9c9c]">
          Si el equipo no está en la lista, queda en el inventario como pendiente y no se publica en el catálogo.
        </p>
      </header>
      <PendingDesk instruments={instruments} items={items} />
    </div>
  );
}
