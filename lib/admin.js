const ADMIN_EMAILS = new Set(["demurigegia0@gmail.com"]);

export function isAdminUser(user) {
  if (!user || typeof user !== "object") return false;
  if (user.app_metadata?.role === "admin") return true;
  const email =
    typeof user.email === "string" ? user.email.trim().toLowerCase() : "";
  return Boolean(email && ADMIN_EMAILS.has(email));
}
