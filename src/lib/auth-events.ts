export function isIdentityChange(event: string): boolean {
  return event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED";
}

export function usesLovableGoogleBroker(host: string): boolean {
  return /(^|\.)lovable\.(app|dev)$/.test(host);
}