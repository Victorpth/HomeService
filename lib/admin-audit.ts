import "server-only";

import { createClient } from "@/lib/supabase/server";

export const auditPageSize = 20;

export const auditActions = [
  "approve_cook",
  "reject_cook",
  "hide_review",
  "show_review",
  "suspend_account",
  "restore_account",
  "approve_admin",
  "reject_admin",
] as const;

export type AuditAction = (typeof auditActions)[number];

export type AuditRow = {
  id: string;
  action: AuditAction;
  recordLabel: string;
  detail: string;
  beforeValue: string;
  afterValue: string;
  createdAt: string;
  adminName: string;
};

export type AuditPage = {
  total: number;
  rows: AuditRow[];
};

export async function readAdminAudit(page: number): Promise<AuditPage | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_audit", {
    page_limit: auditPageSize,
    page_offset: (page - 1) * auditPageSize,
  });

  if (error) {
    return null;
  }

  return parseAudit(data);
}

function parseAudit(value: unknown): AuditPage | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const page = value as Record<string, unknown>;
  const total = typeof page.total === "number" ? page.total : Number(page.total);
  if (!Number.isInteger(total) || total < 0 || !Array.isArray(page.rows)) {
    return null;
  }

  const rows: AuditRow[] = [];
  for (const item of page.rows) {
    const row = parseRow(item);
    if (!row) {
      return null;
    }
    rows.push(row);
  }

  return { total, rows };
}

function parseRow(value: unknown): AuditRow | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const row = value as Record<string, unknown>;
  if (!isAuditAction(row.action)) {
    return null;
  }

  if (
    typeof row.id !== "string" ||
    typeof row.record_label !== "string" ||
    typeof row.detail !== "string" ||
    typeof row.before_value !== "string" ||
    typeof row.after_value !== "string" ||
    typeof row.created_at !== "string" ||
    typeof row.admin_name !== "string"
  ) {
    return null;
  }

  return {
    id: row.id,
    action: row.action,
    recordLabel: row.record_label,
    detail: row.detail,
    beforeValue: row.before_value,
    afterValue: row.after_value,
    createdAt: row.created_at,
    adminName: row.admin_name,
  };
}

function isAuditAction(value: unknown): value is AuditAction {
  return auditActions.some((action) => action === value);
}
