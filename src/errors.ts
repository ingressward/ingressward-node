/**
 * Base error class for all errors thrown by the IngressWard SDK.
 *
 * All SDK errors extend this class, so you can catch at whatever granularity suits
 * your error-handling strategy:
 *
 * ```ts
 * try {
 *   const result = await client.filter(prompt, tenantId);
 * } catch (e) {
 *   if (e instanceof AuthError) {
 *     // bad or revoked API key
 *   } else if (e instanceof RateLimitError) {
 *     // monthly call limit reached — upgrade the plan
 *   } else if (e instanceof IngressWardError) {
 *     // other API or network error
 *   }
 * }
 * ```
 */
export class IngressWardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IngressWardError";
  }
}

/**
 * Thrown when the API responds with HTTP 401.
 *
 * The API key was not recognised or has been revoked. Verify the key in your
 * IngressWard dashboard and ensure it is not being truncated by your secrets
 * management tool or environment variable injection.
 */
export class AuthError extends IngressWardError {
  constructor() {
    super("Invalid API key.");
    this.name = "AuthError";
  }
}

/**
 * Thrown when the API responds with HTTP 429.
 *
 * Your plan's monthly API call limit has been reached. Upgrade your plan in the
 * IngressWard dashboard to restore access, or reduce call volume by caching results
 * for repeated identical prompts.
 */
export class RateLimitError extends IngressWardError {
  constructor() {
    super("Rate limit exceeded. Upgrade your plan.");
    this.name = "RateLimitError";
  }
}
