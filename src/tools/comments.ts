/**
 * Comment Tools
 *
 * MCP tools for Box comment management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all comment-related tools
 */
export function registerCommentTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // Get Comment
  // ===========================================================================
  server.tool(
    'box_get_comment',
    `Get details about a specific comment.

Args:
  - commentId: The ID of the comment
  - fields: Comma-separated list of fields to include
  - format: Response format ('json' or 'markdown')

Returns:
  Comment details including message, author, and timestamps.`,
    {
      commentId: z.string().describe('The ID of the comment'),
      fields: z.string().optional().describe('Comma-separated list of fields to include'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ commentId, fields, format }) => {
      try {
        const fieldList = fields?.split(',').map(f => f.trim());
        const comment = await client.getComment(commentId, fieldList);
        return formatResponse(comment, format, 'comment');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Comment
  // ===========================================================================
  server.tool(
    'box_create_comment',
    `Add a comment to a file.

Args:
  - fileId: The ID of the file to comment on
  - message: The comment message
  - taggedMessage: Optional message with @mentions (format: @[user_id:user_name])

Returns:
  The created comment object.

To mention users in a comment, use the taggedMessage parameter with format:
@[user_id:User Name] Review this section`,
    {
      fileId: z.string().describe('The ID of the file to comment on'),
      message: z.string().describe('The comment message'),
      taggedMessage: z.string().optional().describe('Message with @mentions'),
    },
    async ({ fileId, message, taggedMessage }) => {
      try {
        const comment = await client.createComment(fileId, message, taggedMessage);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Comment created', comment }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Reply to Comment
  // ===========================================================================
  server.tool(
    'box_reply_to_comment',
    `Reply to an existing comment.

Args:
  - commentId: The ID of the comment to reply to
  - message: The reply message
  - taggedMessage: Optional message with @mentions

Returns:
  The created reply comment.`,
    {
      commentId: z.string().describe('The ID of the comment to reply to'),
      message: z.string().describe('The reply message'),
      taggedMessage: z.string().optional().describe('Message with @mentions'),
    },
    async ({ commentId, message, taggedMessage }) => {
      try {
        const comment = await client.replyToComment(commentId, message, taggedMessage);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Reply created', comment }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Comment
  // ===========================================================================
  server.tool(
    'box_update_comment',
    `Update an existing comment.

Args:
  - commentId: The ID of the comment to update
  - message: The new message

Returns:
  The updated comment object.`,
    {
      commentId: z.string().describe('The ID of the comment to update'),
      message: z.string().describe('The new message'),
    },
    async ({ commentId, message }) => {
      try {
        const comment = await client.updateComment(commentId, message);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Comment updated', comment }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Comment
  // ===========================================================================
  server.tool(
    'box_delete_comment',
    `Delete a comment.

Args:
  - commentId: The ID of the comment to delete

Returns:
  Confirmation of deletion.`,
    {
      commentId: z.string().describe('The ID of the comment to delete'),
    },
    async ({ commentId }) => {
      try {
        await client.deleteComment(commentId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Comment ${commentId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
