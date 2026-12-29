export function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

/**
 * Makes loading states observable on localhost. Skipped under Vitest, where it
 * would only slow the suite down.
 */
export function simulateLatency(ms: number) {
  return process.env.NODE_ENV === "test" ? Promise.resolve() : delay(ms);
}
