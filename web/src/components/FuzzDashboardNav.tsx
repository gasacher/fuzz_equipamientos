"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FuzzLogo } from "@/components/FuzzLogo";
import { UserAvatar } from "@/components/UserAvatar";
import { greetingFor } from "@/lib/user-display";

type Props = {
  hubHref: string;
  homeHref?: string;
  catalogHref?: string;
  publicSiteHref?: string;
  userName?: string;
  avatarUrl?: string | null;
  profileHref?: string;
  showLogout?: boolean;
  demo?: boolean;
};

function normalizePath(path: string) {
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path;
}

export function FuzzDashboardNav({
  hubHref,
  homeHref,
  catalogHref,
  publicSiteHref,
  userName,
  avatarUrl,
  profileHref,
  showLogout,
  demo,
}: Props) {
  const pathname = usePathname();
  const isHub = normalizePath(pathname) === normalizePath(hubHref);
  const onProfile = profileHref ? normalizePath(pathname) === normalizePath(profileHref) : false;

  return (
    <nav className="border-b border-white/10 bg-black">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6 md:py-4">
        <FuzzLogo size="bar" href={hubHref} />

        <div className="flex flex-wrap items-center justify-end gap-3 text-sm">
          {!isHub ? (
            <Link
              href={hubHref}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#333] bg-[#111] px-3 py-1.5 text-[#f2f2f2] transition hover:border-[#e50914] hover:text-white"
            >
              ← Dashboard
            </Link>
          ) : (
            <>
              {catalogHref && (
                <Link href={catalogHref} className="text-[#9c9c9c] hover:text-white">
                  Catálogo web
                </Link>
              )}
              {homeHref && (
                <Link href={homeHref} className="text-[#9c9c9c] hover:text-white">
                  Inicio
                </Link>
              )}
              {publicSiteHref && (
                <a
                  href={publicSiteHref}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#9c9c9c] hover:text-white"
                >
                  Ver sitio público
                </a>
              )}
            </>
          )}

          {userName && profileHref && (
            <Link
              href={profileHref}
              aria-current={onProfile ? "page" : undefined}
              className={`inline-flex items-center gap-2 rounded-lg px-2 py-1 ${
                onProfile ? "bg-white/10" : "hover:bg-white/5"
              }`}
            >
              <UserAvatar name={userName} src={avatarUrl} size={32} />
              <span className="text-left leading-tight">
                <span className="block text-sm font-medium text-white">{greetingFor(userName)}</span>
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#9c9c9c]">
                  Perfil
                </span>
              </span>
            </Link>
          )}
          {userName && !profileHref && (
            <span className="inline-flex items-center gap-2">
              <UserAvatar name={userName} src={avatarUrl} size={32} />
              <span className="text-sm font-medium text-white">{greetingFor(userName)}</span>
            </span>
          )}

          {showLogout ? (
            <form action="/api/auth/logout" method="post">
              <button type="submit" className="btn-fuzz-outline text-xs">
                Salir
              </button>
            </form>
          ) : demo ? (
            <span className="btn-fuzz-outline pointer-events-none text-xs opacity-70">Salir</span>
          ) : null}
        </div>
      </div>
    </nav>
  );
}
