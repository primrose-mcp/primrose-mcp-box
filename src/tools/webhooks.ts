/**
 * Webhook Tools
 *
 * MCP tools for Box webhook management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all webhook-related tools
 */
export function registerWebhookTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // List Webhooks
  // ===========================================================================
  server.tool(
    'box_list_webhooks',
    `List all webhooks.

Args:
  - limit: Maximum number of webhooks to return
  - marker: Pagination marker
  - format: Response format ('json' or 'markdown')

Returns:
  List of webhooks.`,
    {
      limit: z.number().int().min(1).max(200).default(100).describe('Maximum number to return'),
      marker: z.string().optional().describe('Pagination marker'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ limit, marker, format }) => {
      try {
        const webhooks = await client.listWebhooks({ limit, marker });
        return formatResponse(webhooks, format, 'webhooks');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Webhook
  // ===========================================================================
  server.tool(
    'box_get_webhook',
    `Get details about a specific webhook.

Args:
  - webhookId: The ID of the webhook
  - format: Response format ('json' or 'markdown')

Returns:
  Webhook details including target, triggers, and address.`,
    {
      webhookId: z.string().describe('The ID of the webhook'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ webhookId, format }) => {
      try {
        const webhook = await client.getWebhook(webhookId);
        return formatResponse(webhook, format, 'webhook');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Webhook
  // ===========================================================================
  server.tool(
    'box_create_webhook',
    `Create a webhook on a file or folder.

Args:
  - targetId: The ID of the file or folder
  - targetType: Type of target ('file' or 'folder')
  - address: URL to receive webhook notifications (must be HTTPS)
  - triggers: Comma-separated list of event triggers

Available triggers for files:
  FILE.UPLOADED, FILE.PREVIEWED, FILE.DOWNLOADED, FILE.TRASHED, FILE.DELETED,
  FILE.RESTORED, FILE.COPIED, FILE.MOVED, FILE.LOCKED, FILE.UNLOCKED,
  FILE.RENAMED, COMMENT.CREATED, COMMENT.UPDATED, COMMENT.DELETED,
  TASK_ASSIGNMENT.CREATED, TASK_ASSIGNMENT.UPDATED, METADATA_INSTANCE.CREATED,
  METADATA_INSTANCE.UPDATED, METADATA_INSTANCE.DELETED, SHARED_LINK.CREATED,
  SHARED_LINK.DELETED, SHARED_LINK.UPDATED

Available triggers for folders:
  FOLDER.CREATED, FOLDER.RENAMED, FOLDER.DOWNLOADED, FOLDER.RESTORED,
  FOLDER.DELETED, FOLDER.COPIED, FOLDER.MOVED, FOLDER.TRASHED

Returns:
  The created webhook.`,
    {
      targetId: z.string().describe('The ID of the file or folder'),
      targetType: z.enum(['file', 'folder']).describe('Type of target'),
      address: z.string().url().describe('URL to receive webhook notifications'),
      triggers: z.string().describe('Comma-separated list of event triggers'),
    },
    async ({ targetId, targetType, address, triggers }) => {
      try {
        const triggerList = triggers.split(',').map(t => t.trim());
        const webhook = await client.createWebhook(targetId, targetType, address, triggerList);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Webhook created', webhook }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Webhook
  // ===========================================================================
  server.tool(
    'box_update_webhook',
    `Update a webhook's address or triggers.

Args:
  - webhookId: The ID of the webhook to update
  - address: New URL to receive notifications
  - triggers: New comma-separated list of triggers

Returns:
  The updated webhook.`,
    {
      webhookId: z.string().describe('The ID of the webhook to update'),
      address: z.string().url().optional().describe('New URL to receive notifications'),
      triggers: z.string().optional().describe('New comma-separated list of triggers'),
    },
    async ({ webhookId, address, triggers }) => {
      try {
        const updates: { address?: string; triggers?: string[] } = {};
        if (address) updates.address = address;
        if (triggers) updates.triggers = triggers.split(',').map(t => t.trim());

        const webhook = await client.updateWebhook(webhookId, updates);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Webhook updated', webhook }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Webhook
  // ===========================================================================
  server.tool(
    'box_delete_webhook',
    `Delete a webhook.

Args:
  - webhookId: The ID of the webhook to delete

Returns:
  Confirmation of deletion.`,
    {
      webhookId: z.string().describe('The ID of the webhook to delete'),
    },
    async ({ webhookId }) => {
      try {
        await client.deleteWebhook(webhookId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Webhook ${webhookId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
