/**
 * Collaboration Tools
 *
 * MCP tools for Box collaboration management (sharing).
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all collaboration-related tools
 */
export function registerCollaborationTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // Get Collaboration
  // ===========================================================================
  server.tool(
    'box_get_collaboration',
    `Get details about a specific collaboration.

Args:
  - collaborationId: The ID of the collaboration
  - fields: Comma-separated list of fields to include
  - format: Response format ('json' or 'markdown')

Returns:
  Collaboration details including role, status, and participants.`,
    {
      collaborationId: z.string().describe('The ID of the collaboration'),
      fields: z.string().optional().describe('Comma-separated list of fields to include'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ collaborationId, fields, format }) => {
      try {
        const fieldList = fields?.split(',').map(f => f.trim());
        const collaboration = await client.getCollaboration(collaborationId, fieldList);
        return formatResponse(collaboration, format, 'collaboration');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Collaboration
  // ===========================================================================
  server.tool(
    'box_create_collaboration',
    `Add a collaboration (share) on a file or folder.

Args:
  - itemId: The ID of the file or folder to share
  - itemType: Type of item ('file' or 'folder')
  - accessibleByType: Type of collaborator ('user' or 'group')
  - accessibleById: ID of the user or group (optional if using login)
  - accessibleByLogin: Email of the user to invite (optional if using id)
  - role: Role for the collaboration (editor, viewer, previewer, uploader, previewer uploader, viewer uploader, co-owner)
  - canViewPath: Allow collaborator to view path to item
  - expiresAt: When the collaboration expires (ISO 8601 format)
  - isAccessOnly: Whether collaboration is access-only

Returns:
  The created collaboration object.

Available roles:
  - editor: Can view, download, edit, upload, delete
  - viewer: Can view and download
  - previewer: Can only preview
  - uploader: Can only upload
  - previewer uploader: Can preview and upload
  - viewer uploader: Can view, download, and upload
  - co-owner: Full access except transferring ownership`,
    {
      itemId: z.string().describe('The ID of the file or folder to share'),
      itemType: z.enum(['file', 'folder']).describe('Type of item'),
      accessibleByType: z.enum(['user', 'group']).describe('Type of collaborator'),
      accessibleById: z.string().optional().describe('ID of the user or group'),
      accessibleByLogin: z.string().optional().describe('Email of the user to invite'),
      role: z.enum(['editor', 'viewer', 'previewer', 'uploader', 'previewer uploader', 'viewer uploader', 'co-owner']).describe('Role for the collaboration'),
      canViewPath: z.boolean().optional().describe('Allow collaborator to view path to item'),
      expiresAt: z.string().optional().describe('When the collaboration expires (ISO 8601 format)'),
      isAccessOnly: z.boolean().optional().describe('Whether collaboration is access-only'),
    },
    async ({ itemId, itemType, accessibleByType, accessibleById, accessibleByLogin, role, canViewPath, expiresAt, isAccessOnly }) => {
      try {
        const accessibleBy: { type: 'user' | 'group'; id?: string; login?: string } = { type: accessibleByType };
        if (accessibleById) accessibleBy.id = accessibleById;
        if (accessibleByLogin) accessibleBy.login = accessibleByLogin;

        const collaboration = await client.createCollaboration(itemId, itemType, accessibleBy, role, {
          can_view_path: canViewPath,
          expires_at: expiresAt,
          is_access_only: isAccessOnly,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Collaboration created', collaboration }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Collaboration
  // ===========================================================================
  server.tool(
    'box_update_collaboration',
    `Update a collaboration's role or settings.

Args:
  - collaborationId: The ID of the collaboration to update
  - role: New role for the collaboration
  - canViewPath: Allow collaborator to view path to item
  - expiresAt: When the collaboration expires (ISO 8601 format)
  - status: Status of the collaboration ('accepted', 'pending', 'rejected')

Returns:
  The updated collaboration object.`,
    {
      collaborationId: z.string().describe('The ID of the collaboration to update'),
      role: z.enum(['editor', 'viewer', 'previewer', 'uploader', 'previewer uploader', 'viewer uploader', 'co-owner']).describe('New role'),
      canViewPath: z.boolean().optional().describe('Allow collaborator to view path'),
      expiresAt: z.string().optional().describe('When the collaboration expires'),
      status: z.enum(['accepted', 'pending', 'rejected']).optional().describe('Status of the collaboration'),
    },
    async ({ collaborationId, role, canViewPath, expiresAt, status }) => {
      try {
        const collaboration = await client.updateCollaboration(collaborationId, role, {
          can_view_path: canViewPath,
          expires_at: expiresAt,
          status,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Collaboration updated', collaboration }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Collaboration
  // ===========================================================================
  server.tool(
    'box_delete_collaboration',
    `Remove a collaboration (unshare).

Args:
  - collaborationId: The ID of the collaboration to remove

Returns:
  Confirmation of removal.`,
    {
      collaborationId: z.string().describe('The ID of the collaboration to remove'),
    },
    async ({ collaborationId }) => {
      try {
        await client.deleteCollaboration(collaborationId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Collaboration ${collaborationId} removed` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Pending Collaborations
  // ===========================================================================
  server.tool(
    'box_get_pending_collaborations',
    `Get all pending collaboration invitations for the current user.

Args:
  - limit: Maximum number of collaborations to return
  - offset: Offset for pagination
  - format: Response format ('json' or 'markdown')

Returns:
  List of pending collaboration invitations.`,
    {
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      offset: z.number().int().min(0).default(0).describe('Offset for pagination'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ limit, offset, format }) => {
      try {
        const collaborations = await client.getPendingCollaborations({ limit, offset });
        return formatResponse(collaborations, format, 'collaborations');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
