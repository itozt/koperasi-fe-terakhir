import { z } from 'zod';

// ============================================================================
// MEMBERSHIP SCHEMA
// ============================================================================

/**
 * User profile with memberships (from GET /users/me).
 */
export const MembershipSchema = z.object({
  membership_id: z.number(),
  tenant_id: z.number(),
  tenant_name: z.string(),
  tenant_slug: z.string(),
  role_id: z.number(),
  role_name: z.string(),
  permissions: z.array(z.string()),
});

export type Membership = z.infer<typeof MembershipSchema>;

// ============================================================================
// USER PROFILE TYPES
// ============================================================================

export const UserProfileSchema = z.object({
  user_id: z.number(),
  uuid: z.string(),
  code: z.string().nullable().optional(),
  name: z.string(),
  email: z.string(),
  avatar: z.string().nullable().optional(),
  is_active: z.boolean(),
  is_verified: z.boolean(),
  memberships: z.array(MembershipSchema),
});

export type UserProfile = z.infer<typeof UserProfileSchema>;

/**
 * Request payload for updating user profile.
 * PUT /api/v1/profile
 */
export interface UpdateProfileRequest {
  name?: string;
  avatar?: string;
}

/**
 * Request payload for changing password.
 * PUT /api/v1/profile/change-password
 */
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

// ============================================================================
// USER MANAGEMENT TYPES (ADMIN)
// ============================================================================

export const UserSchema = z.object({
  id: z.number(),
  uuid: z.string(),
  code: z.string(),
  name: z.string(),
  email: z.string(),
  avatar: z.string().nullable().optional(),
  is_active: z.boolean(),
  is_verified: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type User = z.infer<typeof UserSchema>;

export const CreateUserRequestSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  role_id: z.number().optional(), // Optional initial role assignment
  tenant_id: z.number().optional(), // Optional initial tenant assignment
});

export type CreateUserRequest = z.infer<typeof CreateUserRequestSchema>;

export const UpdateUserRequestSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  avatar: z.string().optional(),
});

export type UpdateUserRequest = z.infer<typeof UpdateUserRequestSchema>;

export const ChangeUserStatusRequestSchema = z.object({
  is_active: z.boolean(),
});

export type ChangeUserStatusRequest = z.infer<
  typeof ChangeUserStatusRequestSchema
>;

// ============================================================================
// MEMBERSHIP MANAGEMENT TYPES
// ============================================================================

export const AssignMembershipRequestSchema = z.object({
  user_id: z.number(),
  tenant_id: z.number(),
  role_id: z.number(),
});

export type AssignMembershipRequest = z.infer<
  typeof AssignMembershipRequestSchema
>;

export const UpdateMembershipRoleRequestSchema = z.object({
  role_id: z.number(),
});

export type UpdateMembershipRoleRequest = z.infer<
  typeof UpdateMembershipRoleRequestSchema
>;
