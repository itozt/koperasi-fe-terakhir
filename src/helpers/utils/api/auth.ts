import { z } from 'zod';

// ============================================================================
// AUTH TYPES (Aligned with Portal-BE_Kong)
// ============================================================================

/**
 * Request payload for phantom-login.
 */
export interface PhantomLoginRequest {
  email: string;
  password: string;
  tenant_id?: number;
}

/**
 * Successful login response when tenant is resolved.
 */
export const PhantomLoginResponseSchema = z
  .object({
    access_token: z.string(),
    token_type: z.literal('Bearer'),
    expires_in: z.number(),
    user: z.object({
      id: z.number(),
      uuid: z.string(),
      name: z.string(),
      email: z.string(),
      avatar: z.string().nullable().optional(),
    }),
    tenant: z.object({
      id: z.number(),
      name: z.string(),
      slug: z.string(),
    }),
  })
  .transform(({ access_token, ...rest }) => ({
    ...rest,
    token: access_token,
  }));

export type PhantomLoginResponse = z.infer<typeof PhantomLoginResponseSchema>;

/**
 * Response when user has multiple tenants and must choose.
 */
export const TenantSelectionResponseSchema = z.object({
  requires_choice: z.literal(true),
  tenants: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      slug: z.string().optional(),
      logo: z.string().nullable().optional(),
    }),
  ),
});

export type TenantSelectionResponse = z.infer<
  typeof TenantSelectionResponseSchema
>;

/**
 * Union type for login response.
 */
export type LoginResult = PhantomLoginResponse | TenantSelectionResponse;

// ============================================================================
// REGISTRATION TYPES
// ============================================================================

/**
 * Request payload for user registration with tenant creation.
 * POST /api/v1/auth/register
 */
export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  company_name: string;
}

/**
 * Successful registration response.
 */
export const RegisterResponseSchema = z.object({
  user_id: z.number(),
  user_uuid: z.string(),
  email: z.string(),
  name: z.string(),
  tenant_id: z.number(),
  tenant_name: z.string(),
  tenant_slug: z.string(),
  role: z.string(),
});

export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;

// ============================================================================
// PASSWORD & VERIFICATION TYPES
// ============================================================================

/**
 * Request payload for email verification.
 * POST /api/v1/auth/verify-email
 */
export interface VerifyEmailRequest {
  token: string;
}

/**
 * Request payload for password reset.
 * POST /api/v1/auth/reset-password
 */
export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

/**
 * Request payload for sending password reset email.
 * POST /api/v1/auth/send-reset-password
 */
export interface SendResetPasswordRequest {
  email: string;
}

/**
 * Request payload for resending verification email.
 * POST /api/v1/auth/resend-verification
 */
export interface ResendVerificationRequest {
  email: string;
}

// ============================================================================
// SESSION TYPES
// ============================================================================

/**
 * Session information from GET /api/v1/auth/session
 * Contains user, tenant, permissions, and role data
 *
 * Actual backend format uses abbreviated field names
 */
export const SessionResponseSchema = z.object({
  uid: z.number().optional(), // user_id (abbreviated)
  user_id: z.number().optional(), // user_id (full)
  uuid: z.string().optional(), // user_uuid (abbreviated)
  user_uuid: z.string().optional(), // user_uuid (full)
  tid: z.number().optional(), // tenant_id (abbreviated)
  tenant_id: z.number().optional(), // tenant_id (full)
  tenant_slug: z.string().optional(),
  roles: z.array(z.string()).optional(),
  permissions: z.array(z.string()).optional(),
  scope: z.string().optional(),
  email: z.string(),
  name: z.string(),
  iat: z.number().optional(), // issued at (optional, from JWT)
  exp: z.number().optional(), // expires at (optional, from JWT)
});

export type SessionResponse = z.infer<typeof SessionResponseSchema>;

/**
 * Token introspection response from POST /api/v1/auth/introspect
 * Used to validate token status
 */
export const IntrospectResponseSchema = z.object({
  active: z.boolean(),
  user_id: z.number().optional(),
  tenant_id: z.number().optional(),
  exp: z.number().optional(),
});

export type IntrospectResponse = z.infer<typeof IntrospectResponseSchema>;

// ============================================================================
// OAUTH TYPES
// ============================================================================

export interface OAuthLoginUrlResponse {
  url: string;
}
