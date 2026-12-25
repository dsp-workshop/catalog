/**
 * Runtime immutability helper backing `@dspws/catalog`'s `readonly` TypeScript contracts.
 *
 * Recursively freezes static catalog object/array trees in place during module initialization so
 * accidental mutations throw in strict mode instead of corrupting shared singleton lookup tables.
 * Intentionally assumes acyclic plain-object/array data (generated static JSON-like tables) to
 * avoid `WeakSet` allocation overhead at startup. Callers pass freshly allocated unaliased
 * literals under `"sideEffects": false` with `/*#__PURE__*\/`, so `freezeDeep` must stay free of
 * external side effects to remain safely tree-shakable.
 */

/** Recursively freezes an object graph in place and returns it. */
export function freezeDeep<T>(value: T): T {
  if (value === null || typeof value !== "object") {
    return value;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      freezeDeep(value[i]);
    }
    return Object.freeze(value);
  }
  for (const prop of Object.values(value as Record<string, unknown>)) {
    freezeDeep(prop);
  }
  return Object.freeze(value);
}
