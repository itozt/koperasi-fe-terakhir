import { z } from 'zod';

// ============================================================================
// MEMBERSHIP MANAGEMENT TYPES
// ============================================================================

/**
 * Request to assign a user to a tenant with a specific role.
 * POST /api/v1/memberships
 */
export const AssignUserToTenantRequestSchema = z.object({
  user_id: z.number(),
  tenant_id: z.number(),
  role_id: z.number(),
});

export type AssignUserToTenantRequest = z.infer<
  typeof AssignUserToTenantRequestSchema
>;

/**
 * Request to remove a user from a tenant.
 * DELETE /api/v1/memberships
 */
export const RemoveUserFromTenantRequestSchema = z.object({
  user_id: z.number(),
  tenant_id: z.number(),
});

export type RemoveUserFromTenantRequest = z.infer<
  typeof RemoveUserFromTenantRequestSchema
>;

/**
 * Request to update a member's role in a tenant.
 * PUT /api/v1/memberships/:id/role
 */
export const UpdateMemberRoleRequestSchema = z.object({
  role_id: z.number(),
});

export type UpdateMemberRoleRequest = z.infer<
  typeof UpdateMemberRoleRequestSchema
>;

// ============================================================================
// MEMBERSHIP RESPONSE TYPES
// ============================================================================

export const MembershipResponseSchema = z.object({
  membership_id: z.number(),
  user_id: z.number(),
  tenant_id: z.number(),
  role_id: z.number(),
  role_name: z.string(),
  created_at: z.string(),
});

export type MembershipResponse = z.infer<typeof MembershipResponseSchema>;
