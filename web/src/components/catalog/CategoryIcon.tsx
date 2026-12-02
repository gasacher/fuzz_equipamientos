import { toPublicCategory } from "@/lib/catalog-categories";

const FILES: Record<string, string> = {
  Guitarras: "/assets/catalog/icons/guitarras.png",
  Bajos: "/assets/catalog/icons/bajos.png",
  Amplificadores: "/assets/catalog/icons/amplificadores.png",
  Pedales: "/assets/catalog/icons/pedales.png",
  Baterías: "/assets/catalog/icons/baterias.png",
  Teclados: "/assets/catalog/icons/teclados.png",
  Audio: "/assets/catalog/icons/audio.png",
  Mics: "/assets/catalog/icons/mics.png",
};

export function CategoryIcon({ name }: { name: string }) {
  const key = toPublicCategory(name);
  const src = FILES[key];
  if (!src) {
    return (
      <span className="cat-icon cat-icon-fallback" aria-hidden>
        {key.slice(0, 1)}
      </span>
    );
  }
  return (
    <span className="cat-icon">
      <img src={src} alt="" width={72} height={72} />
    </span>
  );
}
