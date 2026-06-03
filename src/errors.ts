export class IngressWardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IngressWardError";
  }
}

export class AuthError extends IngressWardError {
  constructor() {
    super("Invalid API key.");
    this.name = "AuthError";
  }
}

export class RateLimitError extends IngressWardError {
  constructor() {
    super("Rate limit exceeded. Upgrade your plan.");
    this.name = "RateLimitError";
  }
}
