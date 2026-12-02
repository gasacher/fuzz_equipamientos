import { redirect } from "next/navigation";
import { OwnAvatarUpload } from "@/components/OwnAvatarUpload";
import { ProfilePasswordForm } from "@/components/ProfilePasswordForm";
import { UserAvatar } from "@/components/UserAvatar";
import { getSession } from "@/lib/auth";
import { readUserProfile } from "@/lib/user-avatar";

export default async function AdminPerfilPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const profile = readUserProfile(session.id);
  const name = profile?.name || session.name;

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#e50914]">Perfil</p>
        <h1 className="fuzz-title mt-2 text-3xl text-white">Tu cuenta</h1>
        <p className="mt-3 text-sm text-[#9c9c9c]">
          La foto se ve en el historial de cada equipo. El nombre y el mail los deja quien administra.
        </p>
      </header>

      <section className="fuzz-card space-y-4 p-5">
        <div className="flex items-center gap-4">
          <UserAvatar name={name} src={profile?.avatarUrl ?? null} size={72} />
          <div className="min-w-0">
            <p className="text-lg font-medium text-white">{name}</p>
            <p className="mt-1 truncate text-sm text-[#9c9c9c]">{session.email}</p>
            <div className="mt-3">
              <OwnAvatarUpload prominent />
            </div>
          </div>
        </div>
      </section>

      <section className="fuzz-card space-y-4 p-5">
        <h2 className="text-lg font-medium text-white">Contraseña</h2>
        <ProfilePasswordForm />
      </section>
    </div>
  );
}
