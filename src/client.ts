import type { FilterResult, FilterFlags, Match } from "./types.js";
import { IngressWardError, AuthError, RateLimitError } from "./errors.js";

const DEFAULT_BASE_URL = "https://www.ingressward.com";

export class IngressWard {
  private apiKey: string;
  private baseUrl: string;

  constructor(options: { apiKey?: string; baseUrl?: string } = {}) {
    const key = options.apiKey ?? process.env.INGRESSWARD_API_KEY;
    if (!key) {
      throw new Error(
        "apiKey is required. Pass it in options or set INGRESSWARD_API_KEY."
      );
    }
    this.apiKey = key;
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/$/, "");
  }

  async filter(prompt: string, tenantId: string): Promise<FilterResult> {
    const resp = await fetch(`${this.baseUrl}/v1/filter`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": this.apiKey,
      },
      body: JSON.stringify({ tenantId, prompt }),
    });

    if (resp.status === 401) throw new AuthError();
    if (resp.status === 429) throw new RateLimitError();
    if (!resp.ok) {
      const text = await resp.text();
      throw new IngressWardError(`API error ${resp.status}: ${text}`);
    }

    const data = await resp.json();
    const flags: FilterFlags = {
      evasiveSpacingDetected: data.flags?.evasiveSpacingDetected ?? false,
      promptInjectionDetected: data.flags?.promptInjectionDetected ?? false,
      obscenePromptingDetected: data.flags?.obscenePromptingDetected ?? false,
    };
    const matches: Match[] = (data.matches ?? []).map((m: any) => ({
      term: m.term,
      method: m.method,
      start: m.start,
      end: m.end,
    }));
    return {
      filteredPrompt: data.filteredPrompt,
      flags,
      matches,
      isClean: matches.length === 0,
    };
  }
}
