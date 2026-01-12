import { addDays } from "date-fns";

const SESSION_DURATION_DAYS = 30;

export function createSessionExpiration() {
  return addDays(new Date(), SESSION_DURATION_DAYS);
}

export function normalizeUA(ua?: string | null) {
  return ua?.toLowerCase().slice(0, 200);
}

export function sameSubnet(ip1?: string, ip2?: string) {
  if (!ip1 || !ip2) return true;

  if (ip1.includes(".") && ip2.includes(".")) {
    return (
      ip1.split(".").slice(0, 3).join(".") ===
      ip2.split(".").slice(0, 3).join(".")
    );
  }

  if (ip1.includes(":") && ip2.includes(":")) {
    return (
      ip1.split(":").slice(0, 4).join(":") ===
      ip2.split(":").slice(0, 4).join(":")
    );
  }

  return false;
}
