/**
 * Get an environment variable and ensure it exists
 */
export function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;

  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }

  return value;
}

/**
 * Get an environment variable as a number
 */
export function getEnvNumber(key: string, defaultValue?: number): number {
  const value = process.env[key];

  if (!value && defaultValue === undefined) {
    throw new Error(`Missing environment variable: ${key}`);
  }

  return value ? parseInt(value, 10) : (defaultValue as number);
}

/**
 * Get an environment variable as a boolean
 */
export function getEnvBoolean(key: string, defaultValue = false): boolean {
  const value = process.env[key];

  if (!value) return defaultValue;

  return ['true', '1', 'yes'].includes(value.toLowerCase());
}
