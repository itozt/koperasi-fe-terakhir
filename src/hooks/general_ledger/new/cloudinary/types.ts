/**
 * Cloudinary Media TypeScript Type Definitions
 * Based on backend DTOs from erp-gl/internal/adapters/primary/http/handlers/cloudinary_handler.go
 */

// ============================================================================
// RESPONSE TYPES
// ============================================================================

/**
 * Result of a single file upload
 */
export interface CloudinaryUploadResult {
  success: boolean;
  public_id: string;
  url: string;
  secure_url: string;
  format: string;
  width?: number; // Only for images
  height?: number; // Only for images
  size: number;
  created_at: string;
}

/**
 * Result of a bulk upload
 */
export interface CloudinaryBulkUploadResult {
  success: boolean;
  total: number;
  success_count: number;
  failed_count: number;
  results: Array<{
    filename: string;
    success: boolean;
    public_id?: string;
    secure_url?: string;
    error?: string;
  }>;
}

/**
 * Cloudinary Asset Details
 */
export interface CloudinaryAsset {
  public_id: string;
  format: string;
  version: number;
  resource_type: string;
  type: string;
  created_at: string;
  bytes: number;
  width?: number; // Only for images
  height?: number; // Only for images
  url: string;
  secure_url: string;
  tags?: string[];
  metadata?: Record<string, unknown>;
}

/**
 * Result of listing assets
 */
export interface CloudinaryListResourcesResponse {
  success: boolean;
  count: number;
  assets: CloudinaryAsset[];
}

/**
 * Result of getting a single asset
 */
export interface CloudinaryGetAssetResponse {
  success: boolean;
  asset: CloudinaryAsset;
  from_cache: boolean;
  duration_ms: number;
}

/**
 * Result of bulk deletion
 */
export interface CloudinaryBulkDeleteResult {
  success: boolean;
  deleted_count: number;
  failed_count: number;
  deleted: string[];
  failed: string[];
  partial: boolean;
  duration_ms: number;
}

/**
 * Folder structure
 */
export interface CloudinaryFolder {
  name: string;
  path: string;
}

/**
 * List folders response
 */
export interface CloudinaryListFoldersResponse {
  success: boolean;
  count: number;
  folders: string[]; // Backend returns paths as string array
}

/**
 * Upload Signature Response
 * Used for direct upload including signature and timestamp
 */
export interface CloudinarySignatureResponse {
  success: boolean;
  signature: string;
  timestamp: number;
  api_key: string;
  cloud_name: string;
  folder: string;
  upload_url: string;
}

/**
 * Transformed URL Response
 */
export interface CloudinaryTransformResponse {
  success: boolean;
  url: string;
}

/**
 * Health Check Response
 */
export interface CloudinaryHealthResponse {
  success: boolean;
  service: string;
  status: string;
  error?: string;
}

// ============================================================================
// REQUEST TYPES
// ============================================================================

/**
 * Parameters for generating a transformed URL
 */
export interface TransformURLParams {
  public_id: string;
  width?: number;
  height?: number;
  crop?: 'fill' | 'scale' | 'fit' | 'limit' | 'pad' | 'crop';
  quality?: string; // e.g., 'auto', '80'
  format?: 'jpg' | 'png' | 'webp' | 'auto';
}

/**
 * Parameters for uploading a file (Client-side usage mainly, but typed for consistency)
 */
export interface UploadFileParams {
  file: File;
  folder?: string;
  tags?: string[];
}

/**
 * Parameters for creating a folder
 */
export interface CreateFolderParams {
  path: string;
}

/**
 * Parameters for bulk delete
 */
export interface BulkDeleteParams {
  public_ids: string[];
  resource_type?: 'image' | 'video' | 'raw';
}

/**
 * Parameters for getting upload signature
 */
export interface GetSignatureParams {
  folder?: string;
  public_id_prefix?: string;
  upload_preset?: string;
}
