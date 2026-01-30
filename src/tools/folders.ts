/**
 * Folder Tools
 *
 * MCP tools for Box folder management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all folder-related tools
 */
export function registerFolderTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // Get Folder
  // ===========================================================================
  server.tool(
    'box_get_folder',
    `Get detailed information about a folder.

Args:
  - folderId: The ID of the folder (use "0" for root folder)
  - fields: Comma-separated list of fields to include
  - format: Response format ('json' or 'markdown')

Returns:
  Folder details including name, size, dates, owner, and more.`,
    {
      folderId: z.string().describe('The ID of the folder (use "0" for root)'),
      fields: z.string().optional().describe('Comma-separated list of fields to include'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ folderId, fields, format }) => {
      try {
        const fieldList = fields?.split(',').map(f => f.trim());
        const folder = await client.getFolder(folderId, fieldList);
        return formatResponse(folder, format, 'folder');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Folder Items
  // ===========================================================================
  server.tool(
    'box_list_folder',
    `List items (files and folders) in a folder.

Args:
  - folderId: The ID of the folder (use "0" for root folder)
  - limit: Maximum number of items to return
  - offset: Offset for pagination
  - marker: Marker for pagination (alternative to offset)
  - fields: Comma-separated list of fields to include
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of files, folders, and web links in the folder.`,
    {
      folderId: z.string().describe('The ID of the folder (use "0" for root)'),
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number of items to return'),
      offset: z.number().int().min(0).optional().describe('Offset for pagination'),
      marker: z.string().optional().describe('Marker for pagination'),
      fields: z.string().optional().describe('Comma-separated list of fields to include'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ folderId, limit, offset, marker, fields, format }) => {
      try {
        const fieldList = fields?.split(',').map(f => f.trim());
        const items = await client.getFolderItems(folderId, { limit, offset, marker, fields: fieldList });
        return formatResponse(items, format, 'folder_items');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Folder
  // ===========================================================================
  server.tool(
    'box_create_folder',
    `Create a new folder.

Args:
  - parentId: The ID of the parent folder (use "0" for root)
  - name: The name for the new folder

Returns:
  The created folder object.`,
    {
      parentId: z.string().describe('The ID of the parent folder (use "0" for root)'),
      name: z.string().describe('The name for the new folder'),
    },
    async ({ parentId, name }) => {
      try {
        const folder = await client.createFolder(parentId, name);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Folder created', folder }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Folder
  // ===========================================================================
  server.tool(
    'box_update_folder',
    `Update folder metadata (name, description, parent folder, tags).

Args:
  - folderId: The ID of the folder to update
  - name: New name for the folder
  - description: New description for the folder
  - parentId: Move folder to this parent folder ID
  - syncState: Sync state ('synced', 'not_synced', 'partially_synced')
  - tags: Comma-separated list of tags

Returns:
  The updated folder object.`,
    {
      folderId: z.string().describe('The ID of the folder to update'),
      name: z.string().optional().describe('New name for the folder'),
      description: z.string().optional().describe('New description for the folder'),
      parentId: z.string().optional().describe('Move folder to this parent folder ID'),
      syncState: z.string().optional().describe('Sync state'),
      tags: z.string().optional().describe('Comma-separated list of tags'),
    },
    async ({ folderId, name, description, parentId, syncState, tags }) => {
      try {
        const updates: { name?: string; description?: string; parent?: { id: string }; sync_state?: string; tags?: string[] } = {};
        if (name) updates.name = name;
        if (description) updates.description = description;
        if (parentId) updates.parent = { id: parentId };
        if (syncState) updates.sync_state = syncState;
        if (tags) updates.tags = tags.split(',').map(t => t.trim());

        const folder = await client.updateFolder(folderId, updates);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Folder updated', folder }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Copy Folder
  // ===========================================================================
  server.tool(
    'box_copy_folder',
    `Copy a folder to another location.

Args:
  - folderId: The ID of the folder to copy
  - parentId: The ID of the destination parent folder
  - name: Optional new name for the copied folder

Returns:
  The copied folder object.`,
    {
      folderId: z.string().describe('The ID of the folder to copy'),
      parentId: z.string().describe('The ID of the destination parent folder'),
      name: z.string().optional().describe('Optional new name for the copied folder'),
    },
    async ({ folderId, parentId, name }) => {
      try {
        const folder = await client.copyFolder(folderId, parentId, name);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Folder copied', folder }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Folder
  // ===========================================================================
  server.tool(
    'box_delete_folder',
    `Delete a folder (moves to trash).

Args:
  - folderId: The ID of the folder to delete
  - recursive: Whether to delete contents recursively (default: false)

Returns:
  Confirmation of deletion.`,
    {
      folderId: z.string().describe('The ID of the folder to delete'),
      recursive: z.boolean().default(false).describe('Whether to delete contents recursively'),
    },
    async ({ folderId, recursive }) => {
      try {
        await client.deleteFolder(folderId, recursive);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Folder ${folderId} deleted (moved to trash)` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Folder Collaborations
  // ===========================================================================
  server.tool(
    'box_get_folder_collaborations',
    `Get all collaborations on a folder.

Args:
  - folderId: The ID of the folder
  - limit: Maximum number of collaborations to return
  - marker: Pagination marker
  - format: Response format ('json' or 'markdown')

Returns:
  List of collaborations on the folder.`,
    {
      folderId: z.string().describe('The ID of the folder'),
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      marker: z.string().optional().describe('Pagination marker'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ folderId, limit, marker, format }) => {
      try {
        const collaborations = await client.getFolderCollaborations(folderId, { limit, marker });
        return formatResponse(collaborations, format, 'collaborations');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Trashed Folder
  // ===========================================================================
  server.tool(
    'box_get_trashed_folder',
    `Get information about a folder in trash.

Args:
  - folderId: The ID of the trashed folder
  - format: Response format ('json' or 'markdown')

Returns:
  The trashed folder details.`,
    {
      folderId: z.string().describe('The ID of the trashed folder'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ folderId, format }) => {
      try {
        const folder = await client.getTrashedFolder(folderId);
        return formatResponse(folder, format, 'folder');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Restore Folder
  // ===========================================================================
  server.tool(
    'box_restore_folder',
    `Restore a folder from trash.

Args:
  - folderId: The ID of the folder to restore
  - name: Optional new name for the restored folder
  - parentId: Optional folder ID to restore to

Returns:
  The restored folder object.`,
    {
      folderId: z.string().describe('The ID of the folder to restore'),
      name: z.string().optional().describe('Optional new name for the restored folder'),
      parentId: z.string().optional().describe('Optional folder ID to restore to'),
    },
    async ({ folderId, name, parentId }) => {
      try {
        const folder = await client.restoreFolder(folderId, name, parentId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Folder restored', folder }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Permanently Delete Folder
  // ===========================================================================
  server.tool(
    'box_permanently_delete_folder',
    `Permanently delete a folder from trash. This cannot be undone.

Args:
  - folderId: The ID of the folder to permanently delete

Returns:
  Confirmation of permanent deletion.`,
    {
      folderId: z.string().describe('The ID of the folder to permanently delete'),
    },
    async ({ folderId }) => {
      try {
        await client.permanentlyDeleteFolder(folderId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Folder ${folderId} permanently deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Trashed Items
  // ===========================================================================
  server.tool(
    'box_get_trashed_items',
    `Get all items in trash.

Args:
  - limit: Maximum number of items to return
  - offset: Offset for pagination
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of trashed items.`,
    {
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number of items to return'),
      offset: z.number().int().min(0).default(0).describe('Offset for pagination'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ limit, offset, format }) => {
      try {
        const items = await client.getTrashedItems({ limit, offset });
        return formatResponse(items, format, 'folder_items');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Folder Locks
  // ===========================================================================
  server.tool(
    'box_get_folder_locks',
    `Get all locks on a folder.

Args:
  - folderId: The ID of the folder
  - format: Response format ('json' or 'markdown')

Returns:
  List of folder locks.`,
    {
      folderId: z.string().describe('The ID of the folder'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ folderId, format }) => {
      try {
        const locks = await client.getFolderLocks(folderId);
        return formatResponse(locks, format, 'folder_locks');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Folder Lock
  // ===========================================================================
  server.tool(
    'box_create_folder_lock',
    `Create a lock on a folder to prevent move and delete operations.

Args:
  - folderId: The ID of the folder to lock

Returns:
  The created folder lock.`,
    {
      folderId: z.string().describe('The ID of the folder to lock'),
    },
    async ({ folderId }) => {
      try {
        const lock = await client.createFolderLock(folderId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Folder locked', lock }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Folder Lock
  // ===========================================================================
  server.tool(
    'box_delete_folder_lock',
    `Remove a lock from a folder.

Args:
  - lockId: The ID of the folder lock to remove

Returns:
  Confirmation of lock removal.`,
    {
      lockId: z.string().describe('The ID of the folder lock to remove'),
    },
    async ({ lockId }) => {
      try {
        await client.deleteFolderLock(lockId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Folder lock ${lockId} removed` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
