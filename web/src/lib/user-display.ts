export function firstName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts[0] ?? "";
}

export function greetingFor(name: string): string {
  const given = firstName(name);
  return given ? `Hola ${given}` : "Hola";
}

/** One initial for a single word, two when the stored name has a surname. */
export function nameInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toLocaleUpperCase("es");
  return (parts[0].charAt(0) + parts[1].charAt(0)).toLocaleUpperCase("es");
}

export function isSafeAvatarSrc(src: string | null | undefined): src is string {
  if (!src || src.includes("..") || src.includes("\\")) return false;
  return src.startsWith("/assets/uploads/avatars/");
}
