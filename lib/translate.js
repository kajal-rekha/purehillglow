const BANGLA_REGEX = /[\u0980-\u09FF]/;

export const containsBangla = (text = "") => BANGLA_REGEX.test(String(text || ""));

export async function translateText(text, targetLang = "en", timeoutMs = 4000) {
  const clean = String(text || "").trim();
  if (!clean) return "";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
      targetLang
    )}&dt=t&q=${encodeURIComponent(clean)}`;

    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return clean;
    const data = await res.json();
    if (!Array.isArray(data?.[0])) return clean;

    const translated = data[0].map((segment) => segment?.[0] || "").join("").trim();
    return translated || clean;
  } catch {
    return clean;
  } finally {
    clearTimeout(timer);
  }
}

export async function buildBilingualText(text) {
  const clean = String(text || "").trim();
  if (!clean) return { en: "", bn: "" };

  if (containsBangla(clean)) {
    const en = await translateText(clean, "en");
    return { en: en || clean, bn: clean };
  }

  const bn = await translateText(clean, "bn");
  return { en: clean, bn: bn || clean };
}
