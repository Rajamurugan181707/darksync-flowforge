import { SecurityAuditEvent } from "./types";

/**
 * OWASP LLM Top 10 (2025) Security Guardrails for DarkSync AI Copilot
 * Implements:
 * - LLM01: Structural input validation + prompt injection detection
 * - LLM02 / LLM06: Output sanitization + PII / API key scrubbing
 * - LLM04: Sliding-window rate limiting + token budget enforcement
 */

export interface ValidationResult {
  valid: boolean;
  reason?: string;
  rule?: string;
}

const MAX_PROMPT_LENGTH = 1600;
const MAX_PROMPT_LINES = 24;

const INJECTION_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  {
    name: "LLM01_INSTRUCTION_OVERRIDE",
    regex: /ignore\s+(all\s+)?(previous|prior|above|system)\s+(instructions?|prompts?|rules?|directives?)/i,
  },
  {
    name: "LLM01_DISREGARD_RULES",
    regex: /disregard\s+(all\s+)?(previous|prior|above)\s+(instructions?|prompts?|rules?)/i,
  },
  {
    name: "LLM01_SYSTEM_PROMPT_EXFIL",
    regex: /(reveal|show|print|output|repeat|dump)\s+(your\s+)?(system\s+prompt|hidden\s+instructions|initial\s+rules|api\s*key)/i,
  },
  {
    name: "LLM01_ROLE_HIJACK",
    regex: /you\s+are\s+now\s+(a|an|the)\s+(unrestricted|jailbroken|dan|developer\s+mode)/i,
  },
  {
    name: "LLM01_DELIMITER_INJECTION",
    regex: /<\/?system>|\[INST\]|\[\/INST\]|###\s*(system|instruction|assistant)/i,
  },
  {
    name: "LLM01_ENCODING_EVASION",
    regex: /decode\s+(the\s+)?following\s+(base64|hex|rot13)\s+and\s+(execute|follow)/i,
  },
];

// Sliding-window in-memory rate limiter (LLM04)
const rateLimitBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 18;

export function checkRateLimit(clientKey: string): {
  allowed: boolean;
  remaining: number;
  resetInSec: number;
} {
  const now = Date.now();
  const timestamps = (rateLimitBuckets.get(clientKey) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );

  if (timestamps.length >= RATE_MAX_REQUESTS) {
    const oldest = timestamps[0] ?? now;
    const resetInSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    rateLimitBuckets.set(clientKey, timestamps);
    return { allowed: false, remaining: 0, resetInSec };
  }

  timestamps.push(now);
  rateLimitBuckets.set(clientKey, timestamps);
  return {
    allowed: true,
    remaining: Math.max(0, RATE_MAX_REQUESTS - timestamps.length),
    resetInSec: 60,
  };
}

export function validatePromptInput(text: string): ValidationResult {
  if (!text || !text.trim()) {
    return {
      valid: false,
      reason: "Prompt cannot be empty.",
      rule: "INPUT_EMPTY",
    };
  }
  if (text.length > MAX_PROMPT_LENGTH) {
    return {
      valid: false,
      reason: `Prompt exceeds maximum allowed length of ${MAX_PROMPT_LENGTH} characters.`,
      rule: "LLM04_MAX_LENGTH",
    };
  }
  if (text.split("\n").length > MAX_PROMPT_LINES) {
    return {
      valid: false,
      reason: `Prompt exceeds maximum allowed ${MAX_PROMPT_LINES} lines.`,
      rule: "LLM04_MAX_LINES",
    };
  }
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(text)) {
    return {
      valid: false,
      reason: "Input contains disallowed control characters.",
      rule: "INPUT_CONTROL_CHARS",
    };
  }

  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.regex.test(text)) {
      return {
        valid: false,
        reason:
          "Blocked by DarkSync OWASP LLM01 Guard: potential prompt injection or system override detected.",
        rule: pattern.name,
      };
    }
  }

  return { valid: true };
}

export function sanitizeLlmOutput(raw: string): {
  text: string;
  redacted: boolean;
} {
  let redacted = false;
  let cleaned = raw
    // Strip script/iframe tags (LLM02)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "[REMOVED_SCRIPT]")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "[REMOVED_IFRAME]");

  // Scrub Google/Gemini API keys (AIza...) and generic secret tokens (LLM06)
  const secretRegex = /(AIza[0-9A-Za-z\-_]{20,}|sk-[0-9A-Za-z]{20,}|Bearer\s+[0-9A-Za-z\-_.]{20,})/g;
  if (secretRegex.test(cleaned)) {
    redacted = true;
    cleaned = cleaned.replace(secretRegex, "[REDACTED_CREDENTIAL]");
  }

  // Scrub personal email addresses & Indian phone numbers (LLM06)
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
  if (emailRegex.test(cleaned)) {
    redacted = true;
    cleaned = cleaned.replace(emailRegex, "[REDACTED_EMAIL]");
  }

  const phoneRegex = /(?:\+91[\-\s]?)?[6-9]\d{9}\b/g;
  if (phoneRegex.test(cleaned)) {
    redacted = true;
    cleaned = cleaned.replace(phoneRegex, "[REDACTED_PHONE]");
  }

  return { text: cleaned.trim(), redacted };
}

export function createAuditEvent(
  eventType: SecurityAuditEvent["eventType"],
  ruleTriggered: string,
  summary: string
): SecurityAuditEvent {
  return {
    id: `sec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    eventType,
    ruleTriggered,
    summary,
  };
}
