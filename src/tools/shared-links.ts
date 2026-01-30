/**
 * Shared Link Tools
 *
 * MCP tools for Box shared links.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all shared link-related tools
 */
export function registerSharedLinkTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // Get Shared Item
  // ===========================================================================
  server.tool(
    'box_get_shared_item',
    `Get an item using a shared link URL.

Args:
  - sharedLink: The shared link URL
  - password: Password if the shared link is password protected
  - format: Response format ('json' or 'markdown')

Returns:
  The file, folder, or web link accessible via the shared link.`,
    {
      sharedLink: z.string().url().describe('The shared link URL'),
      password: z.string().optional().describe('Password if required'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ sharedLink, password, format }) => {
      try {
        const item = await client.getSharedItem(sharedLink, password);
        const itemType = item.type === 'file' ? 'file' : item.type === 'folder' ? 'folder' : 'web_link';
        return formatResponse(item, format, itemType);
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create File Shared Link
  // ===========================================================================
  server.tool(
    'box_create_file_shared_link',
    `Create or update a shared link for a file.

Args:
  - fileId: The ID of the file
  - access: Access level ('open', 'company', 'collaborators')
  - password: Optional password for the shared link
  - unsharedAt: When the link expires (ISO 8601 format)
  - canDownload: Allow download via the shared link
  - canPreview: Allow preview via the shared link
  - canEdit: Allow editing via the shared link

Returns:
  The file with its shared_link information.`,
    {
      fileId: z.string().describe('The ID of the file'),
      access: z.enum(['open', 'company', 'collaborators']).optional().describe('Access level'),
      password: z.string().optional().describe('Password for the shared link'),
      unsharedAt: z.string().optional().describe('When the link expires (ISO 8601)'),
      canDownload: z.boolean().optional().describe('Allow download'),
      canPreview: z.boolean().optional().describe('Allow preview'),
      canEdit: z.boolean().optional().describe('Allow editing'),
    },
    async ({ fileId, access, password, unsharedAt, canDownload, canPreview, canEdit }) => {
      try {
        const permissions = (canDownload !== undefined || canPreview !== undefined || canEdit !== undefined)
          ? { can_download: canDownload, can_preview: canPreview, can_edit: canEdit }
          : undefined;

        const file = await client.createFileSharedLink(fileId, {
          access,
          password,
          unshared_at: unsharedAt,
          permissions,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: 'Shared link created',
                fileId: file.id,
                sharedLink: file.shared_link,
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Folder Shared Link
  // ===========================================================================
  server.tool(
    'box_create_folder_shared_link',
    `Create or update a shared link for a folder.

Args:
  - folderId: The ID of the folder
  - access: Access level ('open', 'company', 'collaborators')
  - password: Optional password for the shared link
  - unsharedAt: When the link expires (ISO 8601 format)
  - canDownload: Allow download via the shared link
  - canPreview: Allow preview via the shared link

Returns:
  The folder with its shared_link information.`,
    {
      folderId: z.string().describe('The ID of the folder'),
      access: z.enum(['open', 'company', 'collaborators']).optional().describe('Access level'),
      password: z.string().optional().describe('Password for the shared link'),
      unsharedAt: z.string().optional().describe('When the link expires (ISO 8601)'),
      canDownload: z.boolean().optional().describe('Allow download'),
      canPreview: z.boolean().optional().describe('Allow preview'),
    },
    async ({ folderId, access, password, unsharedAt, canDownload, canPreview }) => {
      try {
        const permissions = (canDownload !== undefined || canPreview !== undefined)
          ? { can_download: canDownload, can_preview: canPreview }
          : undefined;

        const folder = await client.createFolderSharedLink(folderId, {
          access,
          password,
          unshared_at: unsharedAt,
          permissions,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: 'Shared link created',
                folderId: folder.id,
                sharedLink: folder.shared_link,
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Remove File Shared Link
  // ===========================================================================
  server.tool(
    'box_remove_file_shared_link',
    `Remove the shared link from a file.

Args:
  - fileId: The ID of the file

Returns:
  Confirmation of removal.`,
    {
      fileId: z.string().describe('The ID of the file'),
    },
    async ({ fileId }) => {
      try {
        await client.removeFileSharedLink(fileId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Shared link removed from file ${fileId}` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Remove Folder Shared Link
  // ===========================================================================
  server.tool(
    'box_remove_folder_shared_link',
    `Remove the shared link from a folder.

Args:
  - folderId: The ID of the folder

Returns:
  Confirmation of removal.`,
    {
      folderId: z.string().describe('The ID of the folder'),
    },
    async ({ folderId }) => {
      try {
        await client.removeFolderSharedLink(folderId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Shared link removed from folder ${folderId}` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
