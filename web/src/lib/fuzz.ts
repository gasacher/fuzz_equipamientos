export const FUZZ_EMAIL = "fuzzequipamientos@gmail.com";
export const FUZZ_INSTAGRAM_URL = "https://www.instagram.com/fuzzequipamientos";
export const FUZZ_INSTAGRAM_HANDLE = "@fuzzequipamientos";
export const FUZZ_FACEBOOK_URL = "https://www.facebook.com/fuzzequipamientos";
export const FUZZ_YOUTUBE_URL = "https://www.youtube.com/@fuzzequipamientos";
export const FUZZ_LINKTREE_URL = "https://linktr.ee/fuzzequipamientos";
export const FUZZ_LOCATION = "Paternal, CABA";
export const FUZZ_HOURS = "Lunes a viernes · 11 a 19 h";

/** Número WhatsApp FUZZ (solo dígitos, con código país AR). Configurá en .env */
export function getWhatsAppNumber() {
  const raw = process.env.FUZZ_WHATSAPP ?? "5491161798664";
  return raw.replace(/\D/g, "");
}

export function buildWhatsAppConsultUrl(titulo: string, precio?: string) {
  const detalle = precio ? `${titulo} (${precio})` : titulo;
  const text = encodeURIComponent(`Hola FUZZ! Me interesa comprar: ${detalle}`);
  return `https://wa.me/${getWhatsAppNumber()}?text=${text}`;
}
