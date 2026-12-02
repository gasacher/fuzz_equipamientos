/** Inventario de trabajo: publicados y altas hechas desde pendientes. */
export const workingInventoryWhere = {
  OR: [{ visibleInCatalog: true }, { origen: "alta-pendiente" }],
};
