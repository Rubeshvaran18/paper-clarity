export function isIdentityChange(event: string): boolean {
  return event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED";
}

const LOVABLE_GOOGLE_BROKER_ZONES = [
  "lovable.app",
  "lovable.dev",
  "lovableproject.com",
  "lovableproject-dev.com",
  "gpt-eng.com",
  "gptengineer.run",
];

export function usesLovableGoogleBroker(host: string): boolean {
  return LOVABLE_GOOGLE_BROKER_ZONES.some(
    (zone) => host === zone || host.endsWith(`.${zone}`),
  );
}
