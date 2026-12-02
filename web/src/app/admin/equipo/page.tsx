import Link from "next/link";
import { UserAvatar } from "@/components/UserAvatar";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readUserAvatars } from "@/lib/user-avatar";

const TEAM = [
  "augusto@fuzz.com",
  "karen@fuzz.com",
  "leandro@fuzz.com",
  "mariano@fuzz.com",
];

export default async function AdminEquipoPage() {
  const session = await getSession();
  const users = await prisma.user.findMany({
    where: { email: { in: TEAM } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
  const avatars = readUserAvatars(users.map((user) => user.id));

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#e50914]">Equipo</p>
        <h1 className="fuzz-title mt-2 text-3xl text-white">Usuarios del local</h1>
        <p className="mt-3 max-w-xl text-sm text-[#9c9c9c]">
          Cada persona entra con su usuario. La foto y la contraseña se cambian en Perfil. El
          historial del producto muestra el nombre y la foto, o las iniciales si todavía no hay foto.
        </p>
      </header>

      <ul className="grid gap-3 sm:grid-cols-2">
        {users.map((user) => (
          <li key={user.id} className="fuzz-card flex items-center gap-4 p-5">
            <UserAvatar name={user.name} src={avatars.get(user.id) ?? null} size={48} />
            <div className="min-w-0">
              <p className="font-medium text-white">{user.name}</p>
              <p className="mt-1 truncate text-sm text-[#9c9c9c]">{user.email}</p>
              {session?.id === user.id && (
                <Link href="/admin/perfil" className="mt-2 inline-block text-xs text-white underline">
                  Tu perfil
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
