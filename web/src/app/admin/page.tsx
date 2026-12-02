import { DashboardPillars } from "@/components/DashboardPillars";
import { countManualPending, countUrgentManualPending } from "@/lib/manual-pending";
import { prisma } from "@/lib/prisma";
import { workingInventoryWhere } from "@/lib/working-inventory";

export default async function AdminDashboardPage() {
  const [clientCount, inventoryCount, salesCount, appointmentsPending] = await Promise.all([
    prisma.client.count(),
    prisma.instrument.count({ where: workingInventoryWhere }),
    prisma.sale.count(),
    prisma.showroomAppointment.count({ where: { status: "pending" } }),
  ]);

  return (
    <div className="space-y-10">
      <DashboardPillars
        pathPrefix="/admin"
        catalogHref="/admin/catalogo"
        showroomHref="/showroom"
        stats={{
          clients: clientCount,
          instruments: inventoryCount,
          pendingTotal: countManualPending(),
          pendingCritical: countUrgentManualPending(),
          salesCount,
          appointmentsPending,
          traceabilityReady: true,
        }}
      />
    </div>
  );
}
