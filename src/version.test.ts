import { describe, expect, it } from 'vitest';
import { CORE_NAME } from './version';

describe('socle Opti Core', () => {
  it('expose le nom du noyau', () => {
    expect(CORE_NAME).toBe('Opti Core');
  });
});
