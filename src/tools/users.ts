/**
 * User Tools
 *
 * MCP tools for Box user management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all user-related tools
 */
export function registerUserTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // Get Current User
  // ===========================================================================
  server.tool(
    'box_get_current_user',
    `Get information about the currently authenticated user.

Args:
  - fields: Comma-separated list of fields to include
  - format: Response format ('json' or 'markdown')

Returns:
  Current user details including name, login, status, and more.`,
    {
      fields: z.string().optional().describe('Comma-separated list of fields to include'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ fields, format }) => {
      try {
        const fieldList = fields?.split(',').map(f => f.trim());
        const user = await client.getCurrentUser(fieldList);
        return formatResponse(user, format, 'user');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get User
  // ===========================================================================
  server.tool(
    'box_get_user',
    `Get information about a specific user.

Args:
  - userId: The ID of the user
  - fields: Comma-separated list of fields to include
  - format: Response format ('json' or 'markdown')

Returns:
  User details including name, login, status, and more.`,
    {
      userId: z.string().describe('The ID of the user'),
      fields: z.string().optional().describe('Comma-separated list of fields to include'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ userId, fields, format }) => {
      try {
        const fieldList = fields?.split(',').map(f => f.trim());
        const user = await client.getUser(userId, fieldList);
        return formatResponse(user, format, 'user');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Users
  // ===========================================================================
  server.tool(
    'box_list_users',
    `List all users in the enterprise.

Args:
  - limit: Maximum number of users to return
  - offset: Offset for pagination
  - filterTerm: Search term to filter users
  - userType: Filter by user type ('all', 'managed', 'external')
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of users.`,
    {
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number of users to return'),
      offset: z.number().int().min(0).default(0).describe('Offset for pagination'),
      filterTerm: z.string().optional().describe('Search term to filter users'),
      userType: z.string().optional().describe('Filter by user type'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ limit, offset, filterTerm, userType, format }) => {
      try {
        const users = await client.listUsers({ limit, offset, filter_term: filterTerm, user_type: userType });
        return formatResponse(users, format, 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create User
  // ===========================================================================
  server.tool(
    'box_create_user',
    `Create a new managed user in the enterprise.

Args:
  - login: User's login email
  - name: User's display name
  - role: User role ('admin', 'coadmin', 'user')
  - language: User's language
  - jobTitle: User's job title
  - phone: User's phone number
  - address: User's address
  - spaceAmount: User's total available space in bytes
  - timezone: User's timezone
  - isPlatformAccessOnly: Whether user is app user only

Returns:
  The created user object.`,
    {
      login: z.string().email().describe("User's login email"),
      name: z.string().describe("User's display name"),
      role: z.enum(['admin', 'coadmin', 'user']).optional().describe('User role'),
      language: z.string().optional().describe("User's language"),
      jobTitle: z.string().optional().describe("User's job title"),
      phone: z.string().optional().describe("User's phone number"),
      address: z.string().optional().describe("User's address"),
      spaceAmount: z.number().int().optional().describe("User's total available space in bytes"),
      timezone: z.string().optional().describe("User's timezone"),
      isPlatformAccessOnly: z.boolean().optional().describe('Whether user is app user only'),
    },
    async ({ login, name, role, language, jobTitle, phone, address, spaceAmount, timezone, isPlatformAccessOnly }) => {
      try {
        const user = await client.createUser(login, name, {
          role,
          language,
          job_title: jobTitle,
          phone,
          address,
          space_amount: spaceAmount,
          timezone,
          is_platform_access_only: isPlatformAccessOnly,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'User created', user }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update User
  // ===========================================================================
  server.tool(
    'box_update_user',
    `Update a user's information.

Args:
  - userId: The ID of the user to update
  - name: New display name
  - login: New login email
  - role: New role ('admin', 'coadmin', 'user')
  - jobTitle: New job title
  - phone: New phone number
  - address: New address
  - status: User status ('active', 'inactive')
  - notify: Whether to send notification email

Returns:
  The updated user object.`,
    {
      userId: z.string().describe('The ID of the user to update'),
      name: z.string().optional().describe('New display name'),
      login: z.string().email().optional().describe('New login email'),
      role: z.enum(['admin', 'coadmin', 'user']).optional().describe('New role'),
      jobTitle: z.string().optional().describe('New job title'),
      phone: z.string().optional().describe('New phone number'),
      address: z.string().optional().describe('New address'),
      status: z.enum(['active', 'inactive']).optional().describe('User status'),
      notify: z.boolean().optional().describe('Whether to send notification email'),
    },
    async ({ userId, name, login, role, jobTitle, phone, address, status, notify }) => {
      try {
        const user = await client.updateUser(userId, {
          name,
          login,
          role,
          job_title: jobTitle,
          phone,
          address,
          status,
          notify,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'User updated', user }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete User
  // ===========================================================================
  server.tool(
    'box_delete_user',
    `Delete a user from the enterprise.

Args:
  - userId: The ID of the user to delete
  - notify: Whether to send a notification email (default: true)
  - force: Whether to force delete even if user owns content (default: false)

Returns:
  Confirmation of deletion.`,
    {
      userId: z.string().describe('The ID of the user to delete'),
      notify: z.boolean().default(true).describe('Whether to send a notification email'),
      force: z.boolean().default(false).describe('Whether to force delete'),
    },
    async ({ userId, notify, force }) => {
      try {
        await client.deleteUser(userId, notify, force);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `User ${userId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get User Memberships
  // ===========================================================================
  server.tool(
    'box_get_user_memberships',
    `Get all group memberships for a user.

Args:
  - userId: The ID of the user
  - limit: Maximum number of memberships to return
  - offset: Offset for pagination
  - format: Response format ('json' or 'markdown')

Returns:
  List of group memberships for the user.`,
    {
      userId: z.string().describe('The ID of the user'),
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      offset: z.number().int().min(0).default(0).describe('Offset for pagination'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ userId, limit, offset, format }) => {
      try {
        const memberships = await client.getUserMemberships(userId, { limit, offset });
        return formatResponse(memberships, format, 'group_memberships');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
