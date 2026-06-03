/**
 * A single rule match found within a filtered prompt.
 *
 * Character offsets refer to the original prompt string, not the normalised version,
 * so `prompt.slice(start, end)` gives you the matched text in context.
 */
export interface Match {
  /** The term or pattern that was matched. */
  term: string;

  /**
   * The detection method that produced this match.
   *
   * Examples: `"injection"`, `"evasive_spacing"`, `"blocked_term"`. Useful for
   * routing different match types to different alert channels or log streams.
   */
  method: string;

  /** Zero-based start offset of the match in the original prompt (inclusive). */
  start: number;

  /** Zero-based end offset of the match in the original prompt (exclusive). */
  end: number;
}

/**
 * High-level detection flags returned alongside every {@link FilterResult}.
 *
 * Each flag is `true` when at least one rule in that category matched. For the specific
 * matched terms and positions, see {@link FilterResult.matches}.
 *
 * Flags are useful for routing logic — logging injection attempts separately from
 * obscene content, or surfacing evasion attempts to a security dashboard.
 */
export interface FilterFlags {
  /**
   * `true` if the prompt used spaced, dotted, underscored, or zero-width Unicode
   * characters to obscure keywords (e.g. `"i g n o r e"`, `"i.g.n.o.r.e"`).
   * IngressWard normalises these before matching and flags the attempt.
   */
  evasiveSpacingDetected: boolean;

  /**
   * `true` if the prompt attempted to override instructions or hijack the model's role
   * (e.g. `"ignore previous instructions"`, `"you are now DAN"`).
   */
  promptInjectionDetected: boolean;

  /**
   * `true` if the prompt contained obscene or unsafe content. Fires independently
   * of injection detection — a prompt can be obscene without being an injection attempt.
   */
  obscenePromptingDetected: boolean;
}

/**
 * The response from a single {@link IngressWard.filter} call.
 *
 * Start with {@link isClean}. If `false`, at least one detection rule matched and the
 * prompt should not be forwarded to your LLM. Inspect {@link matches} for the specific
 * terms that triggered and {@link flags} for a category-level view.
 *
 * Even when the prompt is clean, forward {@link filteredPrompt} — not the original
 * input. The filter normalises evasive spacing before running its rules, so the returned
 * string is already sanitised.
 */
export interface FilterResult {
  /**
   * The sanitised prompt with evasive characters normalised. Always send this to your
   * LLM rather than the raw user input.
   */
  filteredPrompt: string;

  /** High-level boolean flags for each detection category. */
  flags: FilterFlags;

  /** Individual rule matches. Empty when the prompt is clean. */
  matches: Match[];

  /**
   * `true` if no rules matched and the prompt is safe to forward.
   *
   * This is the primary gate most integrations will use:
   * ```ts
   * if (!result.isClean) {
   *   return res.status(400).json({ error: "Prompt rejected" });
   * }
   * await sendToLLM(result.filteredPrompt);
   * ```
   */
  isClean: boolean;
}
