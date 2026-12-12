/**
 * A small role-based access control (RBAC) model for the Day 39 lab. Pure functions.
 * Users hold roles, roles hold permissions, and a request is allowed only if one of the
 * user's roles grants the permission. Everything else is denied by default.
 */
export interface RbacModel {
  /** Role name -> permissions the role grants. */
  roles: Record<string, readonly string[]>;
  /** User name -> roles the user holds. */
  assignments: Record<string, readonly string[]>;
}

export interface Decision {
  allowed: boolean;
  /** The user's roles that grant the permission; empty when denied. */
  via: string[];
}

/** Default deny: unknown users, unknown roles and ungranted permissions are all refused. */
export function decide(model: RbacModel, user: string, permission: string): Decision {
  const via = (model.assignments[user] ?? []).filter((role) => (model.roles[role] ?? []).includes(permission));
  return { allowed: via.length > 0, via };
}

/** Every permission a user holds through any role, without duplicates, sorted. */
export function permissionsOf(model: RbacModel, user: string): string[] {
  const all = (model.assignments[user] ?? []).flatMap((role) => model.roles[role] ?? []);
  return [...new Set(all)].sort();
}

export interface SodConflict {
  user: string;
  pair: readonly [string, string];
}

/**
 * Separation of duties check. A conflict exists when one user can do both halves of a pair,
 * whether through a single role or through two roles held together.
 */
export function sodConflicts(model: RbacModel, pairs: readonly (readonly [string, string])[]): SodConflict[] {
  const out: SodConflict[] = [];
  for (const user of Object.keys(model.assignments)) {
    const held = new Set(permissionsOf(model, user));
    for (const pair of pairs) if (held.has(pair[0]) && held.has(pair[1])) out.push({ user, pair });
  }
  return out;
}

export interface Grant {
  role: string;
  permission: string;
}

/** Compare the configured role permissions with what each job needs: missing grants block work, excess grants break least privilege. */
export function compareToRequired(roles: RbacModel["roles"], required: Record<string, readonly string[]>): { missing: Grant[]; excess: Grant[] } {
  const missing: Grant[] = [];
  const excess: Grant[] = [];
  for (const role of new Set([...Object.keys(roles), ...Object.keys(required)])) {
    const have = roles[role] ?? [];
    const need = required[role] ?? [];
    for (const permission of need) if (!have.includes(permission)) missing.push({ role, permission });
    for (const permission of have) if (!need.includes(permission)) excess.push({ role, permission });
  }
  return { missing, excess };
}
