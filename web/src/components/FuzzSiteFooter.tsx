import Link from "next/link";
import { FuzzLogo } from "@/components/FuzzLogo";
import {
  buildWhatsAppConsultUrl,
  FUZZ_EMAIL,
  FUZZ_FACEBOOK_URL,
  FUZZ_HOURS,
  FUZZ_INSTAGRAM_URL,
  FUZZ_LOCATION,
  FUZZ_YOUTUBE_URL,
} from "@/lib/fuzz";
import { appPath } from "@/lib/site-path";

type Props = {
  catalogHref?: string;
  showroomHref?: string;
  note?: string;
};

export function FuzzSiteFooter({
  catalogHref = appPath("/catalogo"),
  showroomHref = appPath("/showroom"),
  note,
}: Props) {
  return (
    <footer className="border-t border-white/10 bg-[#0a0a0a]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <FuzzLogo size="footer" href={catalogHref} />
          <nav className="mt-5 flex flex-wrap gap-2.5" aria-label="Redes FUZZ">
            {[
              { href: FUZZ_INSTAGRAM_URL, label: "Instagram @fuzzequipamientos", path: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm10 2H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-5 3.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2zm0 1.6A2.2 2.2 0 1 0 14.2 12 2.2 2.2 0 0 0 12 9.8zM17.4 6.6a1 1 0 1 1-1 1 1 1 0 0 1 1-1z" },
              { href: FUZZ_FACEBOOK_URL, label: "Facebook FUZZ Equipamientos", path: "M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z" },
              { href: FUZZ_YOUTUBE_URL, label: "YouTube FUZZ Equipamientos", path: "M23 12.2s0-3.2-.4-4.6c-.2-.9-.9-1.6-1.8-1.8C19.2 5.4 12 5.4 12 5.4s-7.2 0-8.8.4c-.9.2-1.6.9-1.8 1.8C1 9 1 12.2 1 12.2s0 3.2.4 4.6c.2.9.9 1.6 1.8 1.8 1.6.4 8.8.4 8.8.4s7.2 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.4.4-4.6.4-4.6zM9.8 15.6V8.8l6.2 3.4-6.2 3.4z" },
              { href: buildWhatsAppConsultUrl("el catálogo FUZZ"), label: "WhatsApp FUZZ", path: "M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26C2.16 5.33 6.6.9 12.05.9c2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.43 9.88-9.88 9.88z" },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2a2a2a] bg-[#111] text-[#f2f2f2] hover:border-[#e50914] hover:bg-[#e50914] hover:text-white"
              >
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current" aria-hidden>
                  <path d={item.path} />
                </svg>
              </a>
            ))}
          </nav>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#9c9c9c]">Showroom</p>
          <p className="mt-3 text-sm text-[#f2f2f2]">{FUZZ_LOCATION}</p>
          <p className="mt-1 text-sm text-[#f2f2f2]">{FUZZ_HOURS}</p>
          <Link href={showroomHref} className="mt-3 inline-block text-sm text-[#e50914] hover:underline">
            Agendar una visita
          </Link>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#9c9c9c]">Catálogo</p>
          <Link href={catalogHref} className="mt-3 block text-sm text-[#f2f2f2] hover:text-white">
            Ver equipos
          </Link>
          <Link href={showroomHref} className="mt-2 block text-sm text-[#f2f2f2] hover:text-white">
            Visitar el local
          </Link>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#9c9c9c]">Contacto</p>
          <a
            href={buildWhatsAppConsultUrl("el catálogo FUZZ")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block text-sm text-[#e50914] hover:underline"
          >
            WhatsApp
          </a>
          <a href={`mailto:${FUZZ_EMAIL}`} className="mt-2 block text-sm text-[#f2f2f2] hover:text-white">
            {FUZZ_EMAIL}
          </a>
          <a
            href={FUZZ_INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 block text-sm text-[#f2f2f2] hover:text-white"
          >
            Instagram
          </a>
          <a
            href={FUZZ_FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 block text-sm text-[#f2f2f2] hover:text-white"
          >
            Facebook
          </a>
          <a
            href={FUZZ_YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 block text-sm text-[#f2f2f2] hover:text-white"
          >
            YouTube
          </a>
          <p className="mt-3 text-xs text-[#9c9c9c]">Precios de referencia en USD.</p>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs text-[#9c9c9c]">
        2026 © Hilo · Todos los derechos reservados
        {note ? ` · ${note}` : ""}
      </p>
    </footer>
  );
}
