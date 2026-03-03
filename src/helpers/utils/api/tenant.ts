import { z } from 'zod';

// ============================================================================
// TENANT MANAGEMENT TYPES
// ============================================================================

/**
 * Tenant member response from GET /api/v1/tenants/:id/members
 */
export const TenantMemberSchema = z.object({
  membership_id: z.number(),
  user_id: z.number(),
  user_uuid: z.string(),
  user_code: z.string(),
  user_name: z.string(),
  user_email: z.string(),
  role_id: z.number(),
  role_name: z.string(),
  joined_at: z.string(),
});

export type TenantMember = z.infer<typeof TenantMemberSchema>;

export const TenantMembersResponseSchema = z.object({
  tenant_id: z.number(),
  tenant_name: z.string(),
  members: z.array(TenantMemberSchema),
});

export type TenantMembersResponse = z.infer<typeof TenantMembersResponseSchema>;

/**
 * Tenant role response from GET /api/v1/tenants/:id/roles
 */
export const TenantRoleSchema = z.object({
  role_id: z.number(),
  role_name: z.string(),
  description: z.string(),
  permission_count: z.number(),
  permissions: z.array(z.string()).optional(),
});

export type TenantRole = z.infer<typeof TenantRoleSchema>;

export const TenantRolesResponseSchema = z.object({
  tenant_id: z.number(),
  roles: z.array(TenantRoleSchema),
});

export type TenantRolesResponse = z.infer<typeof TenantRolesResponseSchema>;

export const UpdateTenantRequestSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  logo: z.string().optional(),
});

export type UpdateTenantRequest = z.infer<typeof UpdateTenantRequestSchema>;
