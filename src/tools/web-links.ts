/**
 * Web Link Tools
 *
 * MCP tools for Box web links (bookmarks).
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all web link-related tools
 */
export function registerWebLinkTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // Get Web Link
  // ===========================================================================
  server.tool(
    'box_get_web_link',
    `Get details about a web link (bookmark).

Args:
  - webLinkId: The ID of the web link
  - format: Response format ('json' or 'markdown')

Returns:
  Web link details including URL, name, and parent folder.`,
    {
      webLinkId: z.string().describe('The ID of the web link'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ webLinkId, format }) => {
      try {
        const webLink = await client.getWebLink(webLinkId);
        return formatResponse(webLink, format, 'web_link');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Web Link
  // ===========================================================================
  server.tool(
    'box_create_web_link',
    `Create a web link (bookmark) in a folder.

Args:
  - folderId: The ID of the parent folder
  - url: The URL the web link points to
  - name: Optional name for the web link
  - description: Optional description

Returns:
  The created web link.`,
    {
      folderId: z.string().describe('The ID of the parent folder'),
      url: z.string().url().describe('The URL the web link points to'),
      name: z.string().optional().describe('Name for the web link'),
      description: z.string().optional().describe('Description'),
    },
    async ({ folderId, url, name, description }) => {
      try {
        const webLink = await client.createWebLink(folderId, url, { name, description });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Web link created', webLink }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Web Link
  // ===========================================================================
  server.tool(
    'box_update_web_link',
    `Update a web link's properties.

Args:
  - webLinkId: The ID of the web link to update
  - url: New URL
  - name: New name
  - description: New description
  - parentId: Move to this folder ID

Returns:
  The updated web link.`,
    {
      webLinkId: z.string().describe('The ID of the web link to update'),
      url: z.string().url().optional().describe('New URL'),
      name: z.string().optional().describe('New name'),
      description: z.string().optional().describe('New description'),
      parentId: z.string().optional().describe('Move to this folder ID'),
    },
    async ({ webLinkId, url, name, description, parentId }) => {
      try {
        const updates: { url?: string; name?: string; description?: string; parent?: { id: string } } = {};
        if (url) updates.url = url;
        if (name) updates.name = name;
        if (description) updates.description = description;
        if (parentId) updates.parent = { id: parentId };

        const webLink = await client.updateWebLink(webLinkId, updates);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Web link updated', webLink }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Web Link
  // ===========================================================================
  server.tool(
    'box_delete_web_link',
    `Delete a web link (moves to trash).

Args:
  - webLinkId: The ID of the web link to delete

Returns:
  Confirmation of deletion.`,
    {
      webLinkId: z.string().describe('The ID of the web link to delete'),
    },
    async ({ webLinkId }) => {
      try {
        await client.deleteWebLink(webLinkId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Web link ${webLinkId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Trashed Web Link
  // ===========================================================================
  server.tool(
    'box_get_trashed_web_link',
    `Get information about a web link in trash.

Args:
  - webLinkId: The ID of the trashed web link
  - format: Response format ('json' or 'markdown')

Returns:
  The trashed web link details.`,
    {
      webLinkId: z.string().describe('The ID of the trashed web link'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ webLinkId, format }) => {
      try {
        const webLink = await client.getTrashedWebLink(webLinkId);
        return formatResponse(webLink, format, 'web_link');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Restore Web Link
  // ===========================================================================
  server.tool(
    'box_restore_web_link',
    `Restore a web link from trash.

Args:
  - webLinkId: The ID of the web link to restore
  - name: Optional new name
  - parentId: Optional folder ID to restore to

Returns:
  The restored web link.`,
    {
      webLinkId: z.string().describe('The ID of the web link to restore'),
      name: z.string().optional().describe('Optional new name'),
      parentId: z.string().optional().describe('Optional folder ID to restore to'),
    },
    async ({ webLinkId, name, parentId }) => {
      try {
        const webLink = await client.restoreWebLink(webLinkId, name, parentId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Web link restored', webLink }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Permanently Delete Web Link
  // ===========================================================================
  server.tool(
    'box_permanently_delete_web_link',
    `Permanently delete a web link from trash. This cannot be undone.

Args:
  - webLinkId: The ID of the web link to permanently delete

Returns:
  Confirmation of permanent deletion.`,
    {
      webLinkId: z.string().describe('The ID of the web link to permanently delete'),
    },
    async ({ webLinkId }) => {
      try {
        await client.permanentlyDeleteWebLink(webLinkId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Web link ${webLinkId} permanently deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
