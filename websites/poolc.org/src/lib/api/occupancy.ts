import { z } from 'zod';
import { publicConfig } from '~/lib/config/publicConfig';

const occupancySchema = z.object({
  status: z.enum(['ok', 'unknown']),
  observedAt: z.string().datetime({ offset: true }).nullable(),
  countedDevices: z.number().int().nonnegative().nullable(),
});

export async function getOccupancy(signal?: AbortSignal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort);
  if (signal?.aborted) controller.abort();
  const timeout = window.setTimeout(abort, 10_000);
  try {
    const response = await fetch(`${publicConfig.apiBaseUrl}/poolc/occupancy`, {
      signal: controller.signal,
      cache: 'no-store',
      credentials: 'omit',
    });
    if (!response.ok) throw new Error('Occupancy unavailable');
    return occupancySchema.parse(await response.json());
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener('abort', abort);
  }
}
