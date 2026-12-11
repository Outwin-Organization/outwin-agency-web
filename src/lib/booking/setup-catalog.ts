import type { Setup } from "@/lib/schemas/areas/setup.schema";

function normalizedSetupReference(value: string | null | undefined): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function normalizedSessionKey(value: string | null | undefined): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function codeNumberSegment(setup: Setup): string {
  const explicitDigits = setup.setup_key?.match(/(\d{1,3})/g)?.at(-1);
  if (explicitDigits) {
    return explicitDigits.padStart(2, "0").slice(-2);
  }

  if (Number.isFinite(setup.display_order)) {
    return String(setup.display_order).padStart(2, "0").slice(-2);
  }

  const fallbackNumber = Number.parseInt(setup.id.replace(/[^a-fA-F0-9]/g, "").slice(-2), 16);
  if (Number.isFinite(fallbackNumber)) {
    return String((fallbackNumber % 99) + 1).padStart(2, "0");
  }

  return "01";
}

function codePrefixToken(source: string): string {
  const tokens = source
    .trim()
    .split(/[\s_-]+/)
    .map((token) => token.replace(/[^A-Za-z0-9]/g, ""))
    .filter(Boolean);

  if (tokens.length >= 2) {
    return `${tokens[0][0]}${tokens[1][0]}`.toUpperCase();
  }

  if (tokens.length === 1) {
    return tokens[0].slice(0, 3).toUpperCase();
  }

  return "ST";
}

function derivedSetupCode(setup: Setup): string {
  const rawKey = setup.setup_key?.trim() ?? "";
  if (/^[A-Z]{2,4}-\d{2}$/i.test(rawKey)) {
    return rawKey.toUpperCase();
  }

  const prefixSource = setup.setup_name_en?.trim() || rawKey || setup.setup_name_ar?.trim() || "setup";
  const prefix = codePrefixToken(prefixSource);
  return `${prefix}-${codeNumberSegment(setup)}`;
}

export function findSetupByReference(
  setups: Setup[] | null | undefined,
  reference: string | null | undefined
): Setup | null {
  const normalizedReference = normalizedSetupReference(reference);
  if (!normalizedReference) return null;

  return setups?.find((setup) => {
    const candidates = [setup.id, setup.setup_key, derivedSetupCode(setup)].filter(Boolean);
    return candidates.includes(normalizedReference);
  }) ?? null;
}

export function getSetupCode(
  setups: Setup[] | null | undefined,
  reference: string | null | undefined
): string | null {
  const setup = findSetupByReference(setups, reference);
  if (setup) return derivedSetupCode(setup);
  return normalizedSetupReference(reference);
}

export function getSetupDisplayName(
  setups: Setup[] | null | undefined,
  reference: string | null | undefined
): string | null {
  const setup = findSetupByReference(setups, reference);
  if (!setup) return normalizedSetupReference(reference);

  const name = setup.setup_name_ar?.trim() || setup.setup_key;
  const code = derivedSetupCode(setup);

  return code && code !== name ? `${name} (${code})` : name;
}

export function setupMatchesSession(
  setup: Setup,
  sessionKey: string | null | undefined
): boolean {
  const normalizedSession = normalizedSessionKey(sessionKey);
  if (!normalizedSession) return true;

  const setupSessions = Array.isArray(setup.session_keys)
    ? setup.session_keys.filter(Boolean)
    : [];

  if (setupSessions.length === 0) return true;

  return setupSessions.includes(normalizedSession);
}
