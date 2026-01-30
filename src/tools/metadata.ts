/**
 * Metadata Tools
 *
 * MCP tools for Box metadata templates and instances.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all metadata-related tools
 */
export function registerMetadataTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // List Enterprise Metadata Templates
  // ===========================================================================
  server.tool(
    'box_list_enterprise_metadata_templates',
    `List all enterprise metadata templates.

Args:
  - limit: Maximum number of templates to return
  - marker: Pagination marker
  - format: Response format ('json' or 'markdown')

Returns:
  List of enterprise metadata templates.`,
    {
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      marker: z.string().optional().describe('Pagination marker'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ limit, marker, format }) => {
      try {
        const templates = await client.listEnterpriseMetadataTemplates({ limit, marker });
        return formatResponse(templates, format, 'metadata_templates');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Global Metadata Templates
  // ===========================================================================
  server.tool(
    'box_list_global_metadata_templates',
    `List all global (Box-provided) metadata templates.

Args:
  - limit: Maximum number of templates to return
  - marker: Pagination marker
  - format: Response format ('json' or 'markdown')

Returns:
  List of global metadata templates.`,
    {
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      marker: z.string().optional().describe('Pagination marker'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ limit, marker, format }) => {
      try {
        const templates = await client.listGlobalMetadataTemplates({ limit, marker });
        return formatResponse(templates, format, 'metadata_templates');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Metadata Template
  // ===========================================================================
  server.tool(
    'box_get_metadata_template',
    `Get a metadata template by scope and key.

Args:
  - scope: Template scope ('enterprise' or 'global')
  - templateKey: Template key
  - format: Response format ('json' or 'markdown')

Returns:
  Metadata template details including fields.`,
    {
      scope: z.string().describe('Template scope (enterprise or global)'),
      templateKey: z.string().describe('Template key'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ scope, templateKey, format }) => {
      try {
        const template = await client.getMetadataTemplate(scope, templateKey);
        return formatResponse(template, format, 'metadata_template');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Metadata Template
  // ===========================================================================
  server.tool(
    'box_create_metadata_template',
    `Create a new enterprise metadata template.

Args:
  - templateKey: Unique template key (lowercase, underscores allowed)
  - displayName: Display name for the template
  - fields: JSON array of field definitions
  - hidden: Whether template is hidden from UI
  - copyInstanceOnItemCopy: Copy metadata when item is copied

Field definition format:
[
  { "type": "string", "key": "field_key", "displayName": "Field Name" },
  { "type": "enum", "key": "status", "displayName": "Status", "options": [{"key": "active"}, {"key": "inactive"}] },
  { "type": "float", "key": "amount", "displayName": "Amount" },
  { "type": "date", "key": "due_date", "displayName": "Due Date" }
]

Field types: string, float, date, enum, multiSelect

Returns:
  The created metadata template.`,
    {
      templateKey: z.string().describe('Unique template key'),
      displayName: z.string().describe('Display name for the template'),
      fields: z.string().optional().describe('JSON array of field definitions'),
      hidden: z.boolean().default(false).describe('Whether template is hidden'),
      copyInstanceOnItemCopy: z.boolean().default(false).describe('Copy metadata when item is copied'),
    },
    async ({ templateKey, displayName, fields, hidden, copyInstanceOnItemCopy }) => {
      try {
        const fieldDefs = fields ? JSON.parse(fields) : undefined;
        const template = await client.createMetadataTemplate('enterprise', templateKey, displayName, fieldDefs, {
          hidden,
          copyInstanceOnItemCopy,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Metadata template created', template }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Metadata Template
  // ===========================================================================
  server.tool(
    'box_delete_metadata_template',
    `Delete a metadata template. Warning: This removes all instances of this template.

Args:
  - scope: Template scope ('enterprise' or 'global')
  - templateKey: Template key

Returns:
  Confirmation of deletion.`,
    {
      scope: z.string().describe('Template scope'),
      templateKey: z.string().describe('Template key'),
    },
    async ({ scope, templateKey }) => {
      try {
        await client.deleteMetadataTemplate(scope, templateKey);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Template ${scope}/${templateKey} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List File Metadata
  // ===========================================================================
  server.tool(
    'box_list_file_metadata',
    `List all metadata instances on a file.

Args:
  - fileId: The ID of the file
  - format: Response format ('json' or 'markdown')

Returns:
  List of metadata instances on the file.`,
    {
      fileId: z.string().describe('The ID of the file'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ fileId, format }) => {
      try {
        const metadata = await client.listFileMetadata(fileId);
        return formatResponse(metadata, format, 'metadata_instances');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get File Metadata
  // ===========================================================================
  server.tool(
    'box_get_file_metadata',
    `Get a specific metadata instance on a file.

Args:
  - fileId: The ID of the file
  - scope: Template scope ('enterprise' or 'global')
  - templateKey: Template key
  - format: Response format ('json' or 'markdown')

Returns:
  The metadata instance.`,
    {
      fileId: z.string().describe('The ID of the file'),
      scope: z.string().describe('Template scope'),
      templateKey: z.string().describe('Template key'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ fileId, scope, templateKey, format }) => {
      try {
        const metadata = await client.getFileMetadata(fileId, scope, templateKey);
        return formatResponse(metadata, format, 'metadata_instance');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create File Metadata
  // ===========================================================================
  server.tool(
    'box_create_file_metadata',
    `Apply a metadata template to a file.

Args:
  - fileId: The ID of the file
  - scope: Template scope ('enterprise' or 'global')
  - templateKey: Template key
  - metadata: JSON object with metadata values

Returns:
  The created metadata instance.`,
    {
      fileId: z.string().describe('The ID of the file'),
      scope: z.string().describe('Template scope'),
      templateKey: z.string().describe('Template key'),
      metadata: z.string().describe('JSON object with metadata values'),
    },
    async ({ fileId, scope, templateKey, metadata }) => {
      try {
        const metadataObj = JSON.parse(metadata);
        const instance = await client.createFileMetadata(fileId, scope, templateKey, metadataObj);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Metadata applied', instance }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update File Metadata
  // ===========================================================================
  server.tool(
    'box_update_file_metadata',
    `Update metadata on a file using JSON Patch operations.

Args:
  - fileId: The ID of the file
  - scope: Template scope
  - templateKey: Template key
  - operations: JSON array of patch operations

Operations format:
[
  { "op": "replace", "path": "/field_key", "value": "new value" },
  { "op": "add", "path": "/new_field", "value": "value" },
  { "op": "remove", "path": "/field_to_remove" }
]

Returns:
  The updated metadata instance.`,
    {
      fileId: z.string().describe('The ID of the file'),
      scope: z.string().describe('Template scope'),
      templateKey: z.string().describe('Template key'),
      operations: z.string().describe('JSON array of patch operations'),
    },
    async ({ fileId, scope, templateKey, operations }) => {
      try {
        const ops = JSON.parse(operations);
        const instance = await client.updateFileMetadata(fileId, scope, templateKey, ops);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Metadata updated', instance }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete File Metadata
  // ===========================================================================
  server.tool(
    'box_delete_file_metadata',
    `Remove a metadata instance from a file.

Args:
  - fileId: The ID of the file
  - scope: Template scope
  - templateKey: Template key

Returns:
  Confirmation of removal.`,
    {
      fileId: z.string().describe('The ID of the file'),
      scope: z.string().describe('Template scope'),
      templateKey: z.string().describe('Template key'),
    },
    async ({ fileId, scope, templateKey }) => {
      try {
        await client.deleteFileMetadata(fileId, scope, templateKey);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Metadata removed' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Folder Metadata
  // ===========================================================================
  server.tool(
    'box_list_folder_metadata',
    `List all metadata instances on a folder.

Args:
  - folderId: The ID of the folder
  - format: Response format ('json' or 'markdown')

Returns:
  List of metadata instances on the folder.`,
    {
      folderId: z.string().describe('The ID of the folder'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ folderId, format }) => {
      try {
        const metadata = await client.listFolderMetadata(folderId);
        return formatResponse(metadata, format, 'metadata_instances');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Folder Metadata
  // ===========================================================================
  server.tool(
    'box_get_folder_metadata',
    `Get a specific metadata instance on a folder.

Args:
  - folderId: The ID of the folder
  - scope: Template scope
  - templateKey: Template key
  - format: Response format ('json' or 'markdown')

Returns:
  The metadata instance.`,
    {
      folderId: z.string().describe('The ID of the folder'),
      scope: z.string().describe('Template scope'),
      templateKey: z.string().describe('Template key'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ folderId, scope, templateKey, format }) => {
      try {
        const metadata = await client.getFolderMetadata(folderId, scope, templateKey);
        return formatResponse(metadata, format, 'metadata_instance');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Folder Metadata
  // ===========================================================================
  server.tool(
    'box_create_folder_metadata',
    `Apply a metadata template to a folder.

Args:
  - folderId: The ID of the folder
  - scope: Template scope
  - templateKey: Template key
  - metadata: JSON object with metadata values

Returns:
  The created metadata instance.`,
    {
      folderId: z.string().describe('The ID of the folder'),
      scope: z.string().describe('Template scope'),
      templateKey: z.string().describe('Template key'),
      metadata: z.string().describe('JSON object with metadata values'),
    },
    async ({ folderId, scope, templateKey, metadata }) => {
      try {
        const metadataObj = JSON.parse(metadata);
        const instance = await client.createFolderMetadata(folderId, scope, templateKey, metadataObj);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Metadata applied', instance }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Folder Metadata
  // ===========================================================================
  server.tool(
    'box_update_folder_metadata',
    `Update metadata on a folder using JSON Patch operations.

Args:
  - folderId: The ID of the folder
  - scope: Template scope
  - templateKey: Template key
  - operations: JSON array of patch operations

Returns:
  The updated metadata instance.`,
    {
      folderId: z.string().describe('The ID of the folder'),
      scope: z.string().describe('Template scope'),
      templateKey: z.string().describe('Template key'),
      operations: z.string().describe('JSON array of patch operations'),
    },
    async ({ folderId, scope, templateKey, operations }) => {
      try {
        const ops = JSON.parse(operations);
        const instance = await client.updateFolderMetadata(folderId, scope, templateKey, ops);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Metadata updated', instance }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Folder Metadata
  // ===========================================================================
  server.tool(
    'box_delete_folder_metadata',
    `Remove a metadata instance from a folder.

Args:
  - folderId: The ID of the folder
  - scope: Template scope
  - templateKey: Template key

Returns:
  Confirmation of removal.`,
    {
      folderId: z.string().describe('The ID of the folder'),
      scope: z.string().describe('Template scope'),
      templateKey: z.string().describe('Template key'),
    },
    async ({ folderId, scope, templateKey }) => {
      try {
        await client.deleteFolderMetadata(folderId, scope, templateKey);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Metadata removed' }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
