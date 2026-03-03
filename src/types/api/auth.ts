// Re-export auth types from helpers
// This provides the @/types/api/auth import path

export {
  type IntrospectResponse,
  IntrospectResponseSchema,
  type LoginResult,
  type OAuthLoginUrlResponse,
  type PhantomLoginRequest,
  type PhantomLoginResponse,
  PhantomLoginResponseSchema,
  type RegisterRequest,
  type RegisterResponse,
  RegisterResponseSchema,
  type ResendVerificationRequest,
  type ResetPasswordRequest,
  type SendResetPasswordRequest,
  type SessionResponse,
  SessionResponseSchema,
  type TenantSelectionResponse,
  TenantSelectionResponseSchema,
  type VerifyEmailRequest,
} from '@/helpers/utils/api/auth';
