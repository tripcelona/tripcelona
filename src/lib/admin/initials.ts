/** One or two letters for a member's avatar: from the name, else the email. */
export function staffInitials(staff: { name: string | null; email: string }) {
  const base = staff.name?.trim() || staff.email;
  const parts = base.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (staff.name ? (parts[1]?.[0] ?? "") : "")).toUpperCase() || "A";
}
