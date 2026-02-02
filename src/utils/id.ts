/**
 * Simple ID generation for queue items.
 * Avoids external deps; sufficient for in-memory queue IDs.
 */

let counter = 0;

export function generateId(): string {
  return `img_${Date.now()}_${++counter}`;
}
