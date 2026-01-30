/**
 * Event Tools
 *
 * MCP tools for Box events and activity monitoring.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all event-related tools
 */
export function registerEventTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // Get Events
  // ===========================================================================
  server.tool(
    'box_get_events',
    `Get user or enterprise events.

Args:
  - streamType: Type of event stream
    - 'all': All events (user)
    - 'changes': Content changes only (user)
    - 'sync': Sync events (user)
    - 'admin_logs': Admin events (enterprise admin only)
    - 'admin_logs_streaming': Admin events streaming (enterprise admin only)
  - streamPosition: Position marker to start from (use next_stream_position from previous call)
  - limit: Maximum number of events to return
  - eventTypes: Comma-separated list of event types to filter
  - createdAfter: Only return events after this date (ISO 8601)
  - createdBefore: Only return events before this date (ISO 8601)
  - format: Response format ('json' or 'markdown')

Returns:
  Events with next_stream_position for pagination.

Common event types:
  - ITEM_CREATE, ITEM_UPLOAD, ITEM_MOVE, ITEM_COPY, ITEM_TRASH, ITEM_UNDELETE_VIA_TRASH
  - ITEM_DOWNLOAD, ITEM_PREVIEW, ITEM_RENAME, ITEM_SHARED_CREATE, ITEM_SHARED_UPDATE
  - COLLABORATION_INVITE, COLLABORATION_ACCEPT, COLLABORATION_REMOVE
  - COMMENT_CREATE, TASK_CREATE, TASK_ASSIGNMENT_CREATE`,
    {
      streamType: z.enum(['all', 'changes', 'sync', 'admin_logs', 'admin_logs_streaming']).default('all').describe('Type of event stream'),
      streamPosition: z.string().optional().describe('Position marker to start from'),
      limit: z.number().int().min(1).max(500).default(100).describe('Maximum number of events'),
      eventTypes: z.string().optional().describe('Comma-separated list of event types'),
      createdAfter: z.string().optional().describe('Only events after this date (ISO 8601)'),
      createdBefore: z.string().optional().describe('Only events before this date (ISO 8601)'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ streamType, streamPosition, limit, eventTypes, createdAfter, createdBefore, format }) => {
      try {
        const events = await client.getEvents({
          stream_type: streamType,
          stream_position: streamPosition,
          limit,
          event_type: eventTypes?.split(',').map(t => t.trim()),
          created_after: createdAfter,
          created_before: createdBefore,
        });
        return formatResponse(events, format, 'events');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Recent Items
  // ===========================================================================
  server.tool(
    'box_get_recent_items',
    `Get recently accessed items for the current user.

Args:
  - limit: Maximum number of items to return
  - marker: Pagination marker
  - fields: Comma-separated list of fields to include
  - format: Response format ('json' or 'markdown')

Returns:
  List of recently accessed files, folders, and web links.`,
    {
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      marker: z.string().optional().describe('Pagination marker'),
      fields: z.string().optional().describe('Fields to include'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ limit, marker, fields, format }) => {
      try {
        const items = await client.getRecentItems({
          limit,
          marker,
          fields: fields?.split(',').map(f => f.trim()),
        });
        return formatResponse(items, format, 'recent_items');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
