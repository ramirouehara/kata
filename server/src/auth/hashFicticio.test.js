import { describe, it, expect, vi } from 'vitest';
import { crearHashFicticio } from './hashFicticio.js';

describe('crearHashFicticio', () => {
  it('calcula el hash una sola vez y después lo reutiliza', async () => {
    const hashear = vi.fn().mockResolvedValue('hash-ficticio');
    const hashFicticio = crearHashFicticio(hashear);

    expect(await hashFicticio()).toBe('hash-ficticio');
    expect(await hashFicticio()).toBe('hash-ficticio');
    expect(hashear).toHaveBeenCalledTimes(1);
  });

  it('si el cálculo falla, el próximo pedido lo vuelve a intentar', async () => {
    const hashear = vi.fn().mockRejectedValueOnce(new Error('sin memoria')).mockResolvedValueOnce('hash-ficticio');
    const hashFicticio = crearHashFicticio(hashear);

    await expect(hashFicticio()).rejects.toThrow('sin memoria');
    expect(await hashFicticio()).toBe('hash-ficticio');
    expect(hashear).toHaveBeenCalledTimes(2);
  });
});
