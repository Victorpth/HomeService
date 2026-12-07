import { signOut } from "@/app/actions/sign-out";
import { primaryButtonClassName, surfaceClassName } from "@/components/styles";
import { requireRole, type Role } from "@/lib/auth";

export async function RolePanel({ role }: { role: Role }) {
  const result = await requireRole(role);

  if (result.status === "missing") {
    return (
      <div className={`flex flex-col gap-4 ${surfaceClassName} p-6`}>
        <p>We could not find your profile.</p>
        <form action={signOut}>
          <button type="submit" className={primaryButtonClassName}>
            Sign out
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-navy px-5 py-4 text-paper">
      <div className="flex flex-col">
        <p className="text-lg font-semibold">{result.profile.full_name}</p>
        <p className="text-sm text-paper/70">Signed in</p>
      </div>
      <span className="rounded-full bg-paper/15 px-3 py-1 text-xs font-medium tracking-wide uppercase">
        {result.profile.role}
      </span>
    </div>
  );
}
