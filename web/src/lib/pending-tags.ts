/** Etiquetas de la acción en un pendiente manual. */
export const PENDING_ACTION_TAGS = [
  "falta_foto",
  "revisar_precio",
  "sin_precio",
  "pendiente_publicar",
  "borrador",
  "urgente",
  "showroom",
  "consignacion",
] as const;

export type PendingActionTag = (typeof PENDING_ACTION_TAGS)[number];

export function isPendingActionTag(value: string): value is PendingActionTag {
  return (PENDING_ACTION_TAGS as readonly string[]).includes(value);
}
