import { signOut } from "@/app/actions/sign-out";
import { primaryButtonClassName, surfaceClassName } from "@/components/styles";
import { requireRole, type Role } from "@/lib/auth";
import { getCopy, roleLabel } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/i18n/get-locale";

export async function RolePanel({ role }: { role: Role }) {
  const result = await requireRole(role);
  const copy = getCopy(await getLocale());

  if (result.status === "missing") {
    return (
      <div className={`flex flex-col gap-4 ${surfaceClassName} p-6`}>
        <p>{copy.missingProfile}</p>
        <form action={signOut}>
          <button type="submit" className={primaryButtonClassName}>
            {copy.signOut}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-navy px-5 py-4 text-paper">
      <div className="flex flex-col">
        <p className="text-lg font-semibold">{result.profile.full_name}</p>
        <p className="text-sm text-paper/70">{copy.signedIn}</p>
      </div>
      <span className="rounded-full bg-paper/15 px-3 py-1 text-xs font-medium tracking-wide uppercase">
        {roleLabel(copy, result.profile.role)}
      </span>
    </div>
  );
}
