/**
 * Cloudinary Media Query Keys
 */

import { createQueryKeys } from '@/lib/api/query-factory';

import type { TransformURLParams } from './types';

export const cloudinaryKeys = createQueryKeys('cloudinary', {
  health: () => ['health'],
  assets: (params?: { folder?: string; resource_type?: string }) => [
    'assets',
    params,
  ],
  asset: (publicId: string, resourceType?: string) => [
    'asset',
    publicId,
    resourceType,
  ],
  folders: (parent?: string) => ['folders', parent],
  transform: (params: TransformURLParams) => ['transform', params],
  signature: (params: { interval: number }) => ['signature', params], // Interval specific used to cache signature for short period
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as any);
