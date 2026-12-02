import { redirect } from "next/navigation";
import { FuzzNav } from "@/components/FuzzNav";
import { getSession } from "@/lib/auth";
import { readUserProfile } from "@/lib/user-avatar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const profile = readUserProfile(session.id);

  return (
    <>
      <FuzzNav
        user={{ ...session, name: profile?.name || session.name }}
        avatarUrl={profile?.avatarUrl ?? null}
      />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </>
  );
}
