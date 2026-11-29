import { invalidFields } from './errors';

const POSITIVE = /^[1-9]\d*$/;
const POSITIVE_MESSAGE = 'Enter a whole number above zero';

/**
 * Reads the parameters of a request. A parameter that is missing or empty takes its default; one
 * with a value the API does not accept is noted, and `done()` refuses the request with 422 and
 * every such field.
 */
export class QueryReader {
  private readonly fields: Record<string, string> = {};

  constructor(private readonly query: Record<string, unknown>) {}

  /** The text of a parameter, trimmed; '' when it is missing. */
  text(name: string): string {
    const value = this.query[name];
    if (value === undefined) {
      return '';
    }
    if (typeof value !== 'string') {
      this.fields[name] = 'Send this once, as text';
      return '';
    }
    return value.trim();
  }

  /** A whole number above zero, or undefined when it is missing. */
  optionalPositive(name: string): number | undefined {
    const value = this.text(name);
    if (value === '') {
      return undefined;
    }
    if (!POSITIVE.test(value) || !Number.isSafeInteger(Number(value))) {
      this.fields[name] ??= POSITIVE_MESSAGE;
      return undefined;
    }
    return Number(value);
  }

  /** A whole number above zero, or `fallback` when it is missing. */
  positive(name: string, fallback: number): number {
    return this.optionalPositive(name) ?? fallback;
  }

  /** One of the numbers offered, or `fallback` when it is missing. */
  numberOneOf<T extends number>(name: string, allowed: readonly T[], fallback: T, message: string): T {
    const value = this.text(name);
    if (value === '') {
      return fallback;
    }
    const found = allowed.find((option) => String(option) === value);
    if (found === undefined) {
      this.fields[name] ??= message;
      return fallback;
    }
    return found;
  }

  /** One of the words offered, or `fallback` when it is missing. */
  oneOf<T extends string>(name: string, allowed: readonly T[], fallback: T, message: string): T {
    return this.optionalOneOf(name, allowed, message) ?? fallback;
  }

  /** One of the words offered, or undefined when it is missing. */
  optionalOneOf<T extends string>(name: string, allowed: readonly T[], message: string): T | undefined {
    const value = this.text(name);
    if (value === '') {
      return undefined;
    }
    const found = allowed.find((option) => option === value);
    if (found === undefined) {
      this.fields[name] ??= message;
    }
    return found;
  }

  /** Notes a parameter whose value the API does not accept. */
  reject(name: string, message: string): void {
    this.fields[name] ??= message;
  }

  /** Refuses the request if any parameter had a value the API does not accept. */
  done(): void {
    if (Object.keys(this.fields).length > 0) {
      throw invalidFields(this.fields);
    }
  }
}

export const DIRECTIONS = ['asc', 'desc'] as const;
export type Direction = (typeof DIRECTIONS)[number];
export const DIRECTION_MESSAGE = 'Choose asc or desc';

/** A text to look for inside a column with LIKE: %, _ and \ stand for themselves. */
export function likePattern(text: string): string {
  return `%${text.replace(/[\\%_]/g, (character) => `\\${character}`)}%`;
}
