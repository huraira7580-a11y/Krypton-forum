/**
 * Shared Anti-Gibberish & Strict Field Validation Engine
 * Used across /apply, /support, /forums, /register, and /profile
 * on BOTH client (instant inline feedback) and server API routes.
 */

export const TIMEZONE_OPTIONS: { value: string; label: string; offsetMinutes: number }[] = [
  { value: "UTC-12:00 — Baker Island", label: "UTC-12:00 — Baker Island", offsetMinutes: -720 },
  { value: "UTC-11:00 — Samoa (SST)", label: "UTC-11:00 — Samoa (SST)", offsetMinutes: -660 },
  { value: "UTC-10:00 — Hawaii (HST)", label: "UTC-10:00 — Hawaii (HST)", offsetMinutes: -600 },
  { value: "UTC-09:00 — Alaska (AKST)", label: "UTC-09:00 — Alaska (AKST)", offsetMinutes: -540 },
  { value: "UTC-08:00 — Pacific (PST / Los Angeles)", label: "UTC-08:00 — Pacific (PST / Los Angeles)", offsetMinutes: -480 },
  { value: "UTC-07:00 — Mountain (MST / Denver)", label: "UTC-07:00 — Mountain (MST / Denver)", offsetMinutes: -420 },
  { value: "UTC-06:00 — Central (CST / Chicago)", label: "UTC-06:00 — Central (CST / Chicago)", offsetMinutes: -360 },
  { value: "UTC-05:00 — Eastern (EST / New York)", label: "UTC-05:00 — Eastern (EST / New York)", offsetMinutes: -300 },
  { value: "UTC-04:00 — Atlantic (AST)", label: "UTC-04:00 — Atlantic (AST)", offsetMinutes: -240 },
  { value: "UTC-03:00 — São Paulo / Buenos Aires (BRT)", label: "UTC-03:00 — São Paulo / Buenos Aires (BRT)", offsetMinutes: -180 },
  { value: "UTC-02:00 — Mid-Atlantic", label: "UTC-02:00 — Mid-Atlantic", offsetMinutes: -120 },
  { value: "UTC-01:00 — Azores", label: "UTC-01:00 — Azores", offsetMinutes: -60 },
  { value: "UTC+00:00 — London / Dublin (GMT)", label: "UTC+00:00 — London / Dublin (GMT)", offsetMinutes: 0 },
  { value: "UTC+01:00 — Central Europe (CET / Berlin / Paris)", label: "UTC+01:00 — Central Europe (CET / Berlin / Paris)", offsetMinutes: 60 },
  { value: "UTC+02:00 — Eastern Europe (EET / Cairo)", label: "UTC+02:00 — Eastern Europe (EET / Cairo)", offsetMinutes: 120 },
  { value: "UTC+03:00 — Riyadh / Moscow / Istanbul", label: "UTC+03:00 — Riyadh / Moscow / Istanbul", offsetMinutes: 180 },
  { value: "UTC+03:30 — Tehran (IRST)", label: "UTC+03:30 — Tehran (IRST)", offsetMinutes: 210 },
  { value: "UTC+04:00 — Dubai / Gulf (GST)", label: "UTC+04:00 — Dubai / Gulf (GST)", offsetMinutes: 240 },
  { value: "UTC+05:00 — Pakistan (PKT / Karachi)", label: "UTC+05:00 — Pakistan (PKT / Karachi)", offsetMinutes: 300 },
  { value: "UTC+05:30 — India / Sri Lanka (IST)", label: "UTC+05:30 — India / Sri Lanka (IST)", offsetMinutes: 330 },
  { value: "UTC+05:45 — Nepal (NPT)", label: "UTC+05:45 — Nepal (NPT)", offsetMinutes: 345 },
  { value: "UTC+06:00 — Dhaka / Bangladesh (BST)", label: "UTC+06:00 — Dhaka / Bangladesh (BST)", offsetMinutes: 360 },
  { value: "UTC+06:30 — Yangon (MMT)", label: "UTC+06:30 — Yangon (MMT)", offsetMinutes: 390 },
  { value: "UTC+07:00 — Bangkok / Jakarta (ICT)", label: "UTC+07:00 — Bangkok / Jakarta (ICT)", offsetMinutes: 420 },
  { value: "UTC+08:00 — Singapore / Manila / Perth (SGT)", label: "UTC+08:00 — Singapore / Manila / Perth (SGT)", offsetMinutes: 480 },
  { value: "UTC+09:00 — Tokyo / Seoul (JST / KST)", label: "UTC+09:00 — Tokyo / Seoul (JST / KST)", offsetMinutes: 540 },
  { value: "UTC+09:30 — Adelaide (ACST)", label: "UTC+09:30 — Adelaide (ACST)", offsetMinutes: 570 },
  { value: "UTC+10:00 — Sydney / Melbourne (AEST)", label: "UTC+10:00 — Sydney / Melbourne (AEST)", offsetMinutes: 600 },
  { value: "UTC+11:00 — Solomon Islands", label: "UTC+11:00 — Solomon Islands", offsetMinutes: 660 },
  { value: "UTC+12:00 — Auckland / New Zealand (NZST)", label: "UTC+12:00 — Auckland / New Zealand (NZST)", offsetMinutes: 720 },
  { value: "UTC+13:00 — Tonga / Phoenix Islands", label: "UTC+13:00 — Tonga / Phoenix Islands", offsetMinutes: 780 },
  { value: "UTC+14:00 — Line Islands (LINT)", label: "UTC+14:00 — Line Islands (LINT)", offsetMinutes: 840 },
];

export const AVAILABILITY_OPTIONS = [
  "5–10 hours/week",
  "10–15 hours/week",
  "15–25 hours/week",
  "25+ hours/week",
] as const;

export function detectUserTimezone(): string {
  try {
    const iana = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const offsetMinutes = -new Date().getTimezoneOffset();

    // Direct friendly IANA matches first
    if (iana.includes("Dhaka")) return "UTC+06:00 — Dhaka / Bangladesh (BST)";
    if (iana.includes("Kolkata") || iana.includes("Colombo"))
      return "UTC+05:30 — India / Sri Lanka (IST)";
    if (iana.includes("Karachi")) return "UTC+05:00 — Pakistan (PKT / Karachi)";
    if (iana.includes("London") || iana.includes("Dublin"))
      return "UTC+00:00 — London / Dublin (GMT)";
    if (iana.includes("New_York") || iana.includes("Toronto"))
      return "UTC-05:00 — Eastern (EST / New York)";
    if (iana.includes("Chicago")) return "UTC-06:00 — Central (CST / Chicago)";
    if (iana.includes("Denver")) return "UTC-07:00 — Mountain (MST / Denver)";
    if (iana.includes("Los_Angeles") || iana.includes("Vancouver"))
      return "UTC-08:00 — Pacific (PST / Los Angeles)";

    // Fallback to nearest offset match
    let closest = TIMEZONE_OPTIONS[12];
    let bestDiff = Infinity;
    for (const opt of TIMEZONE_OPTIONS) {
      const diff = Math.abs(opt.offsetMinutes - offsetMinutes);
      if (diff < bestDiff) {
        bestDiff = diff;
        closest = opt;
      }
    }
    return closest.value;
  } catch {
    return "UTC+00:00 — London / Dublin (GMT)";
  }
}

const KEYBOARD_MASH_SUBSTRINGS = [
  "asdf",
  "fdsa",
  "qwer",
  "rewq",
  "zxcv",
  "vcxz",
  "dfds",
  "fsgds",
  "asfds",
  "sdfg",
  "dfgh",
  "fghj",
  "ghjk",
  "hjkl",
  "jkl;",
  "cvbn",
  "vbnm",
  "dsgdf",
  "gfds",
];

function containsKeyboardMash(word: string): boolean {
  const lower = word.toLowerCase();
  for (const mash of KEYBOARD_MASH_SUBSTRINGS) {
    if (lower.includes(mash)) return true;
  }
  return false;
}

export function validateMinecraftIgn(ign: string): {
  valid: boolean;
  error?: string;
} {
  const trimmed = ign.trim();
  if (!trimmed) {
    return { valid: false, error: "Minecraft IGN is required." };
  }
  if (!/^[a-zA-Z0-9_]{3,16}$/.test(trimmed)) {
    return {
      valid: false,
      error:
        "Enter a valid Minecraft username (3–16 letters, numbers, or underscores).",
    };
  }
  // Reject 5+ identical repeated characters (e.g., aaaaaaa)
  if (/(.)\1{4,}/i.test(trimmed)) {
    return {
      valid: false,
      error: "Please enter your real Minecraft IGN (avoid repeated characters).",
    };
  }
  // Reject obvious keyboard mash or 5+ consecutive consonants with no digits/vowels
  const lettersOnly = trimmed.replace(/[0-9_]/g, "");
  if (
    containsKeyboardMash(trimmed) ||
    (/[bcdfghjklmnpqrstvwxz]{5,}/i.test(lettersOnly) &&
      !/[aeiouy]/i.test(lettersOnly))
  ) {
    return {
      valid: false,
      error: "That looks like random keyboard letters — enter your real Minecraft IGN.",
    };
  }
  return { valid: true };
}

export function validateDiscordUsername(discord: string): {
  valid: boolean;
  error?: string;
} {
  const trimmed = discord.trim().toLowerCase();
  if (!trimmed) {
    return { valid: false, error: "Discord username is required." };
  }
  if (/\s/.test(discord.trim())) {
    return {
      valid: false,
      error: "Discord usernames cannot contain spaces.",
    };
  }
  if (
    !/^[a-z0-9._]{2,32}$/.test(trimmed) ||
    trimmed.startsWith(".") ||
    trimmed.endsWith(".") ||
    trimmed.includes("..")
  ) {
    return {
      valid: false,
      error:
        "Enter a valid Discord username (2–32 lowercase letters, numbers, dots, or underscores).",
    };
  }
  if (/(.)\1{4,}/i.test(trimmed) || containsKeyboardMash(trimmed)) {
    return {
      valid: false,
      error: "Please enter your real Discord username.",
    };
  }
  return { valid: true };
}

export function validateAge(ageInput: string | number): {
  valid: boolean;
  value?: number;
  error?: string;
} {
  const raw = String(ageInput).trim();
  if (!raw) {
    return { valid: false, error: "Age is required." };
  }
  if (!/^\d+$/.test(raw)) {
    return {
      valid: false,
      error: "Age must be a whole number between 1 and 100.",
    };
  }
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1 || num > 100) {
    return {
      valid: false,
      error: "Age must be a valid number between 1 and 100.",
    };
  }
  return { valid: true, value: num };
}

export function validateTimezone(tz: string): {
  valid: boolean;
  error?: string;
} {
  const exists = TIMEZONE_OPTIONS.some((o) => o.value === tz);
  if (!exists) {
    return {
      valid: false,
      error: "Please select a valid timezone from the dropdown.",
    };
  }
  return { valid: true };
}

export function validateUrlField(
  urlInput: string,
  options?: { required?: boolean; httpsOnly?: boolean; label?: string }
): { valid: boolean; error?: string } {
  const trimmed = urlInput.trim();
  const label = options?.label || "URL";

  if (!trimmed) {
    if (options?.required) {
      return {
        valid: false,
        error: `${label} is required for this role (must start with https://).`,
      };
    }
    return { valid: true };
  }

  try {
    const parsed = new URL(trimmed);
    const allowedProtocols = options?.httpsOnly
      ? ["https:"]
      : ["https:", "http:"];
    if (!allowedProtocols.includes(parsed.protocol)) {
      return {
        valid: false,
        error: `${label} must start with ${
          options?.httpsOnly ? "https://" : "https:// or http://"
        }.`,
      };
    }
    const hostParts = parsed.hostname.split(".");
    const tld = hostParts[hostParts.length - 1] ?? "";
    if (hostParts.length < 2 || tld.length < 2 || /\s/.test(trimmed)) {
      return {
        valid: false,
        error: `Please enter a valid ${label} with a real domain (e.g., https://github.com/yourname).`,
      };
    }
    return { valid: true };
  } catch {
    return {
      valid: false,
      error: `Enter a valid ${
        options?.httpsOnly ? "https://" : "https://"
      } link (e.g., https://youtube.com/...).`,
    };
  }
}

export function extractRealWords(text: string): string[] {
  return text.trim().match(/[a-zA-Z]{2,}/g) ?? [];
}

function isGibberishWord(word: string): boolean {
  const lower = word.toLowerCase();
  if (containsKeyboardMash(lower)) return true;
  if (/(.)\1{3,}/i.test(lower)) return true;
  if (lower.length >= 4 && !/[aeiouy]/i.test(lower)) return true;
  if (/[bcdfghjklmnpqrstvwxz]{5,}/i.test(lower)) return true;
  return false;
}

export function isMeaningfulText(
  text: string,
  minChars: number,
  minWords: number,
  fieldLabel = "This field"
): {
  valid: boolean;
  error?: string;
  charCount: number;
  wordCount: number;
} {
  const trimmed = text.trim();
  const words = extractRealWords(trimmed);
  const charCount = trimmed.length;
  const wordCount = words.length;

  if (charCount < minChars || wordCount < minWords) {
    return {
      valid: false,
      charCount,
      wordCount,
      error: `${fieldLabel} needs at least ${minChars} characters and ${minWords} real words (currently ${charCount} chars, ${wordCount} words).`,
    };
  }

  // Reject 4+ identical consecutive characters anywhere
  if (/(.)\1{3,}/i.test(trimmed)) {
    return {
      valid: false,
      charCount,
      wordCount,
      error: `${fieldLabel} contains repeated characters — please write a genuine response.`,
    };
  }

  // Check keyboard mash / random consonant clusters across words of length >= 4
  const checkable = words.filter((w) => w.length >= 4);
  if (checkable.length > 0) {
    const badWords = checkable.filter(isGibberishWord);
    if (
      badWords.length / checkable.length > 0.35 ||
      words.some((w) => containsKeyboardMash(w))
    ) {
      return {
        valid: false,
        charCount,
        wordCount,
        error: `${fieldLabel} appears to contain random or gibberish letters. Please write clear, real sentences.`,
      };
    }
  }

  // Unique word diversity ratio (prevent "good good good good good...")
  if (words.length >= 6) {
    const unique = new Set(words.map((w) => w.toLowerCase()));
    if (unique.size / words.length < 0.35) {
      return {
        valid: false,
        charCount,
        wordCount,
        error: `Please avoid repeating the same words in ${fieldLabel.toLowerCase()}.`,
      };
    }
  }

  return { valid: true, charCount, wordCount };
}
