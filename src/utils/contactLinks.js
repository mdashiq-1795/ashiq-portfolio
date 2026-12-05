export function resolveExternalUrl(value) {
  const input = typeof value === "string" ? value.trim() : "";
  if (!input) return { href: null, error: null };

  try {
    const url = new URL(input);
    if (url.protocol !== "https:" || !url.hostname || url.username || url.password) {
      return { href: null, error: "Use a valid HTTPS URL." };
    }

    return { href: url.href, error: null };
  } catch {
    return { href: null, error: "Use a valid HTTPS URL." };
  }
}

export function resolveTelephoneHref(value) {
  const input = typeof value === "string" ? value.trim() : "";
  if (!input) return { href: null, error: null };

  const digits = input.replace(/\D/g, "");
  if (!/^\+?[\d\s().-]+$/.test(input) || digits.length < 7 || digits.length > 15) {
    return { href: null, error: "Check the phone number in portfolio.js." };
  }

  return {
    href: `tel:${input.startsWith("+") ? "+" : ""}${digits}`,
    error: null,
  };
}

export function resolveWhatsAppHref(value) {
  const input = typeof value === "string" ? value.trim().replace(/[\s().-]/g, "") : "";
  if (!input) return { href: null, error: null };

  const match = input.match(/^\+?([1-9]\d{6,14})$/);
  if (!match) {
    return { href: null, error: "Use an international-format WhatsApp number in portfolio.js." };
  }

  return { href: `https://wa.me/${match[1]}`, error: null };
}
