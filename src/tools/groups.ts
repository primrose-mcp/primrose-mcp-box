/**
 * Group Tools
 *
 * MCP tools for Box group management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all group-related tools
 */
export function registerGroupTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // List Groups
  // ===========================================================================
  server.tool(
    'box_list_groups',
    `List all groups in the enterprise.

Args:
  - limit: Maximum number of groups to return
  - offset: Offset for pagination
  - filterTerm: Search term to filter groups
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of groups.`,
    {
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number of groups to return'),
      offset: z.number().int().min(0).default(0).describe('Offset for pagination'),
      filterTerm: z.string().optional().describe('Search term to filter groups'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ limit, offset, filterTerm, format }) => {
      try {
        const groups = await client.listGroups({ limit, offset, filter_term: filterTerm });
        return formatResponse(groups, format, 'groups');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Group
  // ===========================================================================
  server.tool(
    'box_get_group',
    `Get information about a specific group.

Args:
  - groupId: The ID of the group
  - fields: Comma-separated list of fields to include
  - format: Response format ('json' or 'markdown')

Returns:
  Group details including name, description, and settings.`,
    {
      groupId: z.string().describe('The ID of the group'),
      fields: z.string().optional().describe('Comma-separated list of fields to include'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ groupId, fields, format }) => {
      try {
        const fieldList = fields?.split(',').map(f => f.trim());
        const group = await client.getGroup(groupId, fieldList);
        return formatResponse(group, format, 'group');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Group
  // ===========================================================================
  server.tool(
    'box_create_group',
    `Create a new group in the enterprise.

Args:
  - name: The name of the group
  - description: Description of the group
  - provenance: Custom identifier for external groups
  - externalSyncIdentifier: External sync identifier
  - invitabilityLevel: Who can invite to the group ('admins_only', 'admins_and_members', 'all_managed_users')
  - memberViewabilityLevel: Who can view members ('admins_only', 'admins_and_members', 'all_managed_users')

Returns:
  The created group object.`,
    {
      name: z.string().describe('The name of the group'),
      description: z.string().optional().describe('Description of the group'),
      provenance: z.string().optional().describe('Custom identifier for external groups'),
      externalSyncIdentifier: z.string().optional().describe('External sync identifier'),
      invitabilityLevel: z.enum(['admins_only', 'admins_and_members', 'all_managed_users']).optional().describe('Who can invite to the group'),
      memberViewabilityLevel: z.enum(['admins_only', 'admins_and_members', 'all_managed_users']).optional().describe('Who can view members'),
    },
    async ({ name, description, provenance, externalSyncIdentifier, invitabilityLevel, memberViewabilityLevel }) => {
      try {
        const group = await client.createGroup(name, {
          description,
          provenance,
          external_sync_identifier: externalSyncIdentifier,
          invitability_level: invitabilityLevel,
          member_viewability_level: memberViewabilityLevel,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Group created', group }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Group
  // ===========================================================================
  server.tool(
    'box_update_group',
    `Update a group's information.

Args:
  - groupId: The ID of the group to update
  - name: New name for the group
  - description: New description
  - provenance: New provenance
  - externalSyncIdentifier: New external sync identifier
  - invitabilityLevel: Who can invite to the group
  - memberViewabilityLevel: Who can view members

Returns:
  The updated group object.`,
    {
      groupId: z.string().describe('The ID of the group to update'),
      name: z.string().optional().describe('New name for the group'),
      description: z.string().optional().describe('New description'),
      provenance: z.string().optional().describe('New provenance'),
      externalSyncIdentifier: z.string().optional().describe('New external sync identifier'),
      invitabilityLevel: z.enum(['admins_only', 'admins_and_members', 'all_managed_users']).optional().describe('Who can invite'),
      memberViewabilityLevel: z.enum(['admins_only', 'admins_and_members', 'all_managed_users']).optional().describe('Who can view members'),
    },
    async ({ groupId, name, description, provenance, externalSyncIdentifier, invitabilityLevel, memberViewabilityLevel }) => {
      try {
        const group = await client.updateGroup(groupId, {
          name,
          description,
          provenance,
          external_sync_identifier: externalSyncIdentifier,
          invitability_level: invitabilityLevel,
          member_viewability_level: memberViewabilityLevel,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Group updated', group }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Group
  // ===========================================================================
  server.tool(
    'box_delete_group',
    `Delete a group from the enterprise.

Args:
  - groupId: The ID of the group to delete

Returns:
  Confirmation of deletion.`,
    {
      groupId: z.string().describe('The ID of the group to delete'),
    },
    async ({ groupId }) => {
      try {
        await client.deleteGroup(groupId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Group ${groupId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Group Memberships
  // ===========================================================================
  server.tool(
    'box_get_group_memberships',
    `Get all members of a group.

Args:
  - groupId: The ID of the group
  - limit: Maximum number of memberships to return
  - offset: Offset for pagination
  - format: Response format ('json' or 'markdown')

Returns:
  List of group memberships.`,
    {
      groupId: z.string().describe('The ID of the group'),
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      offset: z.number().int().min(0).default(0).describe('Offset for pagination'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ groupId, limit, offset, format }) => {
      try {
        const memberships = await client.getGroupMemberships(groupId, { limit, offset });
        return formatResponse(memberships, format, 'group_memberships');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Group Collaborations
  // ===========================================================================
  server.tool(
    'box_get_group_collaborations',
    `Get all collaborations for a group.

Args:
  - groupId: The ID of the group
  - limit: Maximum number of collaborations to return
  - offset: Offset for pagination
  - format: Response format ('json' or 'markdown')

Returns:
  List of collaborations for the group.`,
    {
      groupId: z.string().describe('The ID of the group'),
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      offset: z.number().int().min(0).default(0).describe('Offset for pagination'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ groupId, limit, offset, format }) => {
      try {
        const collaborations = await client.getGroupCollaborations(groupId, { limit, offset });
        return formatResponse(collaborations, format, 'collaborations');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Group Membership
  // ===========================================================================
  server.tool(
    'box_get_group_membership',
    `Get a specific group membership.

Args:
  - membershipId: The ID of the group membership
  - fields: Comma-separated list of fields to include
  - format: Response format ('json' or 'markdown')

Returns:
  Group membership details.`,
    {
      membershipId: z.string().describe('The ID of the group membership'),
      fields: z.string().optional().describe('Comma-separated list of fields to include'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ membershipId, fields, format }) => {
      try {
        const fieldList = fields?.split(',').map(f => f.trim());
        const membership = await client.getGroupMembership(membershipId, fieldList);
        return formatResponse(membership, format, 'group_membership');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Add User to Group
  // ===========================================================================
  server.tool(
    'box_add_user_to_group',
    `Add a user to a group.

Args:
  - userId: The ID of the user to add
  - groupId: The ID of the group
  - role: Role in the group ('member' or 'admin')

Returns:
  The created group membership.`,
    {
      userId: z.string().describe('The ID of the user to add'),
      groupId: z.string().describe('The ID of the group'),
      role: z.enum(['member', 'admin']).default('member').describe('Role in the group'),
    },
    async ({ userId, groupId, role }) => {
      try {
        const membership = await client.addUserToGroup(userId, groupId, role);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'User added to group', membership }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Group Membership
  // ===========================================================================
  server.tool(
    'box_update_group_membership',
    `Update a user's role in a group.

Args:
  - membershipId: The ID of the group membership
  - role: New role ('member' or 'admin')

Returns:
  The updated group membership.`,
    {
      membershipId: z.string().describe('The ID of the group membership'),
      role: z.enum(['member', 'admin']).describe('New role in the group'),
    },
    async ({ membershipId, role }) => {
      try {
        const membership = await client.updateGroupMembership(membershipId, role);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Membership updated', membership }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Remove User from Group
  // ===========================================================================
  server.tool(
    'box_remove_user_from_group',
    `Remove a user from a group.

Args:
  - membershipId: The ID of the group membership to remove

Returns:
  Confirmation of removal.`,
    {
      membershipId: z.string().describe('The ID of the group membership to remove'),
    },
    async ({ membershipId }) => {
      try {
        await client.removeUserFromGroup(membershipId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Membership ${membershipId} removed` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
