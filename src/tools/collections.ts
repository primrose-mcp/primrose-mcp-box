/**
 * Collection Tools
 *
 * MCP tools for Box collections (favorites).
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all collection-related tools
 */
export function registerCollectionTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // List Collections
  // ===========================================================================
  server.tool(
    'box_list_collections',
    `List all collections (e.g., Favorites) for the current user.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  List of collections.`,
    {
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ format }) => {
      try {
        const collections = await client.listCollections();
        return formatResponse(collections, format, 'collections');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Collection Items
  // ===========================================================================
  server.tool(
    'box_get_collection_items',
    `Get items in a collection.

Args:
  - collectionId: The ID of the collection
  - limit: Maximum number of items to return
  - offset: Offset for pagination
  - format: Response format ('json' or 'markdown')

Returns:
  Items (files, folders, web links) in the collection.`,
    {
      collectionId: z.string().describe('The ID of the collection'),
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      offset: z.number().int().min(0).default(0).describe('Offset for pagination'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ collectionId, limit, offset, format }) => {
      try {
        const items = await client.getCollectionItems(collectionId, { limit, offset });
        return formatResponse(items, format, 'folder_items');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Add File to Collection
  // ===========================================================================
  server.tool(
    'box_add_file_to_collection',
    `Add a file to a collection (e.g., mark as favorite).

Args:
  - fileId: The ID of the file
  - collectionId: The ID of the collection

Returns:
  The updated file.`,
    {
      fileId: z.string().describe('The ID of the file'),
      collectionId: z.string().describe('The ID of the collection'),
    },
    async ({ fileId, collectionId }) => {
      try {
        const file = await client.addFileToCollection(fileId, collectionId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'File added to collection', file }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Remove File from Collection
  // ===========================================================================
  server.tool(
    'box_remove_file_from_collection',
    `Remove a file from a collection.

Args:
  - fileId: The ID of the file
  - collectionId: The ID of the collection

Returns:
  The updated file.`,
    {
      fileId: z.string().describe('The ID of the file'),
      collectionId: z.string().describe('The ID of the collection'),
    },
    async ({ fileId, collectionId }) => {
      try {
        const file = await client.removeFileFromCollection(fileId, collectionId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'File removed from collection', file }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Add Folder to Collection
  // ===========================================================================
  server.tool(
    'box_add_folder_to_collection',
    `Add a folder to a collection (e.g., mark as favorite).

Args:
  - folderId: The ID of the folder
  - collectionId: The ID of the collection

Returns:
  The updated folder.`,
    {
      folderId: z.string().describe('The ID of the folder'),
      collectionId: z.string().describe('The ID of the collection'),
    },
    async ({ folderId, collectionId }) => {
      try {
        const folder = await client.addFolderToCollection(folderId, collectionId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Folder added to collection', folder }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Remove Folder from Collection
  // ===========================================================================
  server.tool(
    'box_remove_folder_from_collection',
    `Remove a folder from a collection.

Args:
  - folderId: The ID of the folder
  - collectionId: The ID of the collection

Returns:
  The updated folder.`,
    {
      folderId: z.string().describe('The ID of the folder'),
      collectionId: z.string().describe('The ID of the collection'),
    },
    async ({ folderId, collectionId }) => {
      try {
        const folder = await client.removeFolderFromCollection(folderId, collectionId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Folder removed from collection', folder }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
