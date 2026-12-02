"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  buildWhatsAppConsultUrl,
  FUZZ_HOURS,
  FUZZ_INSTAGRAM_HANDLE,
  FUZZ_INSTAGRAM_URL,
  FUZZ_LOCATION,
} from "@/lib/fuzz";
import { appPath, withBasePath } from "@/lib/site-path";

const IG_ICON =
  "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm10 2H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-5 3.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2zm0 1.6A2.2 2.2 0 1 0 14.2 12 2.2 2.2 0 0 0 12 9.8zM17.4 6.6a1 1 0 1 1-1 1 1 1 0 0 1 1-1z";

const SLIDES = [
  {
    src: withBasePath("/assets/img/hero-fuzz.jpg"),
    alt: "Showroom FUZZ Equipamientos",
    kicker: "FUZZ Equipamientos · Buenos Aires",
    title: "Catálogo en el showroom",
    heading: "h1" as const,
    // Fender tweed: both cabinets sit in the middle of the 3:2 frame.
    focus: "center 46%",
  },
  {
    src: withBasePath("/assets/catalog/guitarra_negra.jpeg"),
    alt: "Instagram FUZZ Equipamientos",
    kicker: "Instagram",
    title: "Seguinos",
    heading: "h2" as const,
    ig: true,
    // Les Paul sunburst: keep the headstock, then as much stand as the frame allows.
    focus: "center 42%",
  },
  {
    src: withBasePath("/assets/catalog/amplificador.jpeg"),
    alt: "Showroom FUZZ en Paternal",
    kicker: `Showroom · ${FUZZ_LOCATION}`,
    title: "Probá el equipo en el local",
    heading: "h2" as const,
    meta: FUZZ_HOURS,
    // Black Telecaster in the orange case: headstock stays in, lower bout stays in.
    focus: "center 70%",
  },
];

export function CatalogHeroBanner() {
  const [index, setIndex] = useState(0);
  const active = SLIDES[index];
  const wa = buildWhatsAppConsultUrl("el catálogo FUZZ");

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const TitleTag = active.heading;

  return (
    <section className="relative h-[min(66.6vw,calc(100svh-8.5rem-1px))] w-full overflow-hidden">
      {SLIDES.map((slide, slideIndex) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={slide.src}
          src={slide.src}
          alt={slideIndex === index ? slide.alt : ""}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            slideIndex === index ? "opacity-100" : "opacity-0"
          }`}
          style={{ objectPosition: slide.focus }}
          fetchPriority={slideIndex === 0 ? "high" : "low"}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/25" />

      <div className="absolute inset-0 flex flex-col items-center justify-end px-4 pb-10 text-center md:pb-14">
        {active.ig && (
          <span className="hero-ig-mark mb-3.5" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d={IG_ICON} />
            </svg>
          </span>
        )}
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#e50914]">
          {active.kicker}
        </p>
        <TitleTag className="fuzz-title mt-3 max-w-3xl text-4xl text-white md:text-6xl">
          {active.title}
        </TitleTag>
        {active.ig && (
          <p className="hero-handle mt-2">{FUZZ_INSTAGRAM_HANDLE}</p>
        )}
        {active.meta && <p className="hero-meta mt-2">{active.meta}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {active.ig ? (
            <a
              href={FUZZ_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-fuzz"
            >
              Seguinos en Instagram
            </a>
          ) : (
            <>
              <Link href={appPath("/showroom")} className="btn-fuzz">
                Agendar visita
              </Link>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-fuzz-outline bg-black/40"
              >
                {index === 0 ? "Escribinos por WhatsApp" : "WhatsApp"}
              </a>
            </>
          )}
        </div>
        <div className="mt-6 flex gap-2">
          {SLIDES.map((slide, slideIndex) => (
            <button
              key={slide.src}
              type="button"
              aria-label={`Ver ${slide.alt}`}
              onClick={() => setIndex(slideIndex)}
              className={`h-1.5 rounded-full transition ${
                slideIndex === index ? "w-6 bg-[#e50914]" : "w-2 bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
