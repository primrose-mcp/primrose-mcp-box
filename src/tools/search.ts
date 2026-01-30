/**
 * Search Tools
 *
 * MCP tools for Box search functionality.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all search-related tools
 */
export function registerSearchTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // Search
  // ===========================================================================
  server.tool(
    'box_search',
    `Search for files, folders, and web links.

Args:
  - query: Search query string
  - type: Filter by item type ('file', 'folder', 'web_link')
  - ancestorFolderIds: Comma-separated folder IDs to search within
  - fileExtensions: Comma-separated file extensions to filter (e.g., 'pdf,doc,txt')
  - contentTypes: Comma-separated content types ('name', 'description', 'file_content', 'comments', 'tags')
  - createdAtRange: Created date range as 'from,to' in ISO 8601 format
  - updatedAtRange: Updated date range as 'from,to' in ISO 8601 format
  - sizeRange: Size range in bytes as 'min,max'
  - ownerUserIds: Comma-separated owner user IDs
  - trashContent: Include trash ('non_trashed_only', 'trashed_only', 'all_items')
  - limit: Maximum number of results to return
  - offset: Offset for pagination
  - fields: Comma-separated list of fields to include
  - sort: Sort field
  - direction: Sort direction ('ASC' or 'DESC')
  - format: Response format ('json' or 'markdown')

Returns:
  Search results with files, folders, and web links matching the query.`,
    {
      query: z.string().describe('Search query string'),
      type: z.enum(['file', 'folder', 'web_link']).optional().describe('Filter by item type'),
      ancestorFolderIds: z.string().optional().describe('Comma-separated folder IDs to search within'),
      fileExtensions: z.string().optional().describe('Comma-separated file extensions'),
      contentTypes: z.string().optional().describe('Content types to search'),
      createdAtRange: z.string().optional().describe('Created date range as from,to'),
      updatedAtRange: z.string().optional().describe('Updated date range as from,to'),
      sizeRange: z.string().optional().describe('Size range in bytes as min,max'),
      ownerUserIds: z.string().optional().describe('Comma-separated owner user IDs'),
      trashContent: z.enum(['non_trashed_only', 'trashed_only', 'all_items']).optional().describe('Include trash'),
      limit: z.number().int().min(1).max(200).default(30).describe('Maximum results'),
      offset: z.number().int().min(0).default(0).describe('Offset for pagination'),
      fields: z.string().optional().describe('Fields to include'),
      sort: z.string().optional().describe('Sort field'),
      direction: z.enum(['ASC', 'DESC']).optional().describe('Sort direction'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ query, type, ancestorFolderIds, fileExtensions, contentTypes, createdAtRange, updatedAtRange, sizeRange, ownerUserIds, trashContent, limit, offset, fields, sort, direction, format }) => {
      try {
        const result = await client.search(query, {
          type,
          ancestor_folder_ids: ancestorFolderIds?.split(',').map(id => id.trim()),
          file_extensions: fileExtensions?.split(',').map(ext => ext.trim()),
          content_types: contentTypes?.split(',').map(ct => ct.trim()),
          created_at_range: createdAtRange?.split(',').map(d => d.trim()),
          updated_at_range: updatedAtRange?.split(',').map(d => d.trim()),
          size_range: sizeRange?.split(',').map(s => parseInt(s.trim(), 10)),
          owner_user_ids: ownerUserIds?.split(',').map(id => id.trim()),
          trash_content: trashContent,
          limit,
          offset,
          fields: fields?.split(',').map(f => f.trim()),
          sort,
          direction,
        });
        return formatResponse(result, format, 'search_results');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
