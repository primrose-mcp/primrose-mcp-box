/**
 * File Tools
 *
 * MCP tools for Box file management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all file-related tools
 */
export function registerFileTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // Get File
  // ===========================================================================
  server.tool(
    'box_get_file',
    `Get detailed information about a file.

Args:
  - fileId: The ID of the file
  - fields: Comma-separated list of fields to include
  - format: Response format ('json' or 'markdown')

Returns:
  File details including name, size, dates, owner, and more.`,
    {
      fileId: z.string().describe('The ID of the file'),
      fields: z.string().optional().describe('Comma-separated list of fields to include'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ fileId, fields, format }) => {
      try {
        const fieldList = fields?.split(',').map(f => f.trim());
        const file = await client.getFile(fileId, fieldList);
        return formatResponse(file, format, 'file');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Download File
  // ===========================================================================
  server.tool(
    'box_download_file',
    `Download the content of a file.

Args:
  - fileId: The ID of the file to download

Returns:
  The file content as base64 encoded string.`,
    {
      fileId: z.string().describe('The ID of the file to download'),
    },
    async ({ fileId }) => {
      try {
        const content = await client.downloadFile(fileId);
        const base64 = Buffer.from(content).toString('base64');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                fileId,
                contentBase64: base64,
                sizeBytes: content.byteLength,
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
  // Upload File
  // ===========================================================================
  server.tool(
    'box_upload_file',
    `Upload a new file to a folder.

Args:
  - folderId: The ID of the parent folder (use "0" for root)
  - filename: The name for the uploaded file
  - content: The file content (text or base64 encoded)
  - isBase64: Whether the content is base64 encoded (default: false)

Returns:
  The created file object.`,
    {
      folderId: z.string().describe('The ID of the parent folder (use "0" for root)'),
      filename: z.string().describe('The name for the uploaded file'),
      content: z.string().describe('The file content (text or base64 encoded)'),
      isBase64: z.boolean().default(false).describe('Whether the content is base64 encoded'),
    },
    async ({ folderId, filename, content, isBase64 }) => {
      try {
        const fileContent = isBase64
          ? Buffer.from(content, 'base64').buffer.slice(0) as ArrayBuffer
          : content;
        const file = await client.uploadFile(folderId, filename, fileContent);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'File uploaded', file }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Upload File Version
  // ===========================================================================
  server.tool(
    'box_upload_file_version',
    `Upload a new version of an existing file.

Args:
  - fileId: The ID of the file to update
  - content: The new file content (text or base64 encoded)
  - isBase64: Whether the content is base64 encoded (default: false)

Returns:
  The updated file object.`,
    {
      fileId: z.string().describe('The ID of the file to update'),
      content: z.string().describe('The new file content (text or base64 encoded)'),
      isBase64: z.boolean().default(false).describe('Whether the content is base64 encoded'),
    },
    async ({ fileId, content, isBase64 }) => {
      try {
        const fileContent = isBase64
          ? Buffer.from(content, 'base64').buffer.slice(0) as ArrayBuffer
          : content;
        const file = await client.uploadFileVersion(fileId, fileContent);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'File version uploaded', file }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update File
  // ===========================================================================
  server.tool(
    'box_update_file',
    `Update file metadata (name, description, parent folder, tags).

Args:
  - fileId: The ID of the file to update
  - name: New name for the file
  - description: New description for the file
  - parentId: Move file to this folder ID
  - tags: Comma-separated list of tags

Returns:
  The updated file object.`,
    {
      fileId: z.string().describe('The ID of the file to update'),
      name: z.string().optional().describe('New name for the file'),
      description: z.string().optional().describe('New description for the file'),
      parentId: z.string().optional().describe('Move file to this folder ID'),
      tags: z.string().optional().describe('Comma-separated list of tags'),
    },
    async ({ fileId, name, description, parentId, tags }) => {
      try {
        const updates: { name?: string; description?: string; parent?: { id: string }; tags?: string[] } = {};
        if (name) updates.name = name;
        if (description) updates.description = description;
        if (parentId) updates.parent = { id: parentId };
        if (tags) updates.tags = tags.split(',').map(t => t.trim());

        const file = await client.updateFile(fileId, updates);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'File updated', file }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Copy File
  // ===========================================================================
  server.tool(
    'box_copy_file',
    `Copy a file to another folder.

Args:
  - fileId: The ID of the file to copy
  - parentId: The ID of the destination folder
  - name: Optional new name for the copied file

Returns:
  The copied file object.`,
    {
      fileId: z.string().describe('The ID of the file to copy'),
      parentId: z.string().describe('The ID of the destination folder'),
      name: z.string().optional().describe('Optional new name for the copied file'),
    },
    async ({ fileId, parentId, name }) => {
      try {
        const file = await client.copyFile(fileId, parentId, name);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'File copied', file }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete File
  // ===========================================================================
  server.tool(
    'box_delete_file',
    `Delete a file (moves to trash).

Args:
  - fileId: The ID of the file to delete

Returns:
  Confirmation of deletion.`,
    {
      fileId: z.string().describe('The ID of the file to delete'),
    },
    async ({ fileId }) => {
      try {
        await client.deleteFile(fileId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `File ${fileId} deleted (moved to trash)` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get File Versions
  // ===========================================================================
  server.tool(
    'box_get_file_versions',
    `Get all versions of a file.

Args:
  - fileId: The ID of the file
  - limit: Maximum number of versions to return
  - offset: Offset for pagination
  - format: Response format ('json' or 'markdown')

Returns:
  List of file versions.`,
    {
      fileId: z.string().describe('The ID of the file'),
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number of versions to return'),
      offset: z.number().int().min(0).default(0).describe('Offset for pagination'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ fileId, limit, offset, format }) => {
      try {
        const versions = await client.getFileVersions(fileId, { limit, offset });
        return formatResponse(versions, format, 'file_versions');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Promote File Version
  // ===========================================================================
  server.tool(
    'box_promote_file_version',
    `Promote an older version to be the current version.

Args:
  - fileId: The ID of the file
  - versionId: The ID of the version to promote

Returns:
  The promoted file version.`,
    {
      fileId: z.string().describe('The ID of the file'),
      versionId: z.string().describe('The ID of the version to promote'),
    },
    async ({ fileId, versionId }) => {
      try {
        const version = await client.promoteFileVersion(fileId, versionId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Version promoted', version }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete File Version
  // ===========================================================================
  server.tool(
    'box_delete_file_version',
    `Delete a specific version of a file.

Args:
  - fileId: The ID of the file
  - versionId: The ID of the version to delete

Returns:
  Confirmation of deletion.`,
    {
      fileId: z.string().describe('The ID of the file'),
      versionId: z.string().describe('The ID of the version to delete'),
    },
    async ({ fileId, versionId }) => {
      try {
        await client.deleteFileVersion(fileId, versionId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Version ${versionId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get File Thumbnail
  // ===========================================================================
  server.tool(
    'box_get_file_thumbnail',
    `Get a thumbnail image for a file.

Args:
  - fileId: The ID of the file
  - extension: Thumbnail format ('png' or 'jpg')
  - minHeight: Minimum height in pixels
  - minWidth: Minimum width in pixels

Returns:
  Thumbnail as base64 encoded string.`,
    {
      fileId: z.string().describe('The ID of the file'),
      extension: z.enum(['png', 'jpg']).default('png').describe('Thumbnail format'),
      minHeight: z.number().int().min(1).optional().describe('Minimum height in pixels'),
      minWidth: z.number().int().min(1).optional().describe('Minimum width in pixels'),
    },
    async ({ fileId, extension, minHeight, minWidth }) => {
      try {
        const thumbnail = await client.getFileThumbnail(fileId, extension, minHeight, minWidth);
        const base64 = Buffer.from(thumbnail).toString('base64');
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                fileId,
                format: extension,
                thumbnailBase64: base64,
                sizeBytes: thumbnail.byteLength,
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
  // Get File Comments
  // ===========================================================================
  server.tool(
    'box_get_file_comments',
    `Get all comments on a file.

Args:
  - fileId: The ID of the file
  - limit: Maximum number of comments to return
  - offset: Offset for pagination
  - format: Response format ('json' or 'markdown')

Returns:
  List of comments on the file.`,
    {
      fileId: z.string().describe('The ID of the file'),
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number of comments to return'),
      offset: z.number().int().min(0).default(0).describe('Offset for pagination'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ fileId, limit, offset, format }) => {
      try {
        const comments = await client.getFileComments(fileId, { limit, offset });
        return formatResponse(comments, format, 'comments');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get File Tasks
  // ===========================================================================
  server.tool(
    'box_get_file_tasks',
    `Get all tasks on a file.

Args:
  - fileId: The ID of the file
  - format: Response format ('json' or 'markdown')

Returns:
  List of tasks on the file.`,
    {
      fileId: z.string().describe('The ID of the file'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ fileId, format }) => {
      try {
        const tasks = await client.getFileTasks(fileId);
        return formatResponse(tasks, format, 'tasks');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get File Collaborations
  // ===========================================================================
  server.tool(
    'box_get_file_collaborations',
    `Get all collaborations on a file.

Args:
  - fileId: The ID of the file
  - limit: Maximum number of collaborations to return
  - marker: Pagination marker
  - format: Response format ('json' or 'markdown')

Returns:
  List of collaborations on the file.`,
    {
      fileId: z.string().describe('The ID of the file'),
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      marker: z.string().optional().describe('Pagination marker'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ fileId, limit, marker, format }) => {
      try {
        const collaborations = await client.getFileCollaborations(fileId, { limit, marker });
        return formatResponse(collaborations, format, 'collaborations');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Trashed File
  // ===========================================================================
  server.tool(
    'box_get_trashed_file',
    `Get information about a file in trash.

Args:
  - fileId: The ID of the trashed file
  - format: Response format ('json' or 'markdown')

Returns:
  The trashed file details.`,
    {
      fileId: z.string().describe('The ID of the trashed file'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ fileId, format }) => {
      try {
        const file = await client.getTrashedFile(fileId);
        return formatResponse(file, format, 'file');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Restore File
  // ===========================================================================
  server.tool(
    'box_restore_file',
    `Restore a file from trash.

Args:
  - fileId: The ID of the file to restore
  - name: Optional new name for the restored file
  - parentId: Optional folder ID to restore to

Returns:
  The restored file object.`,
    {
      fileId: z.string().describe('The ID of the file to restore'),
      name: z.string().optional().describe('Optional new name for the restored file'),
      parentId: z.string().optional().describe('Optional folder ID to restore to'),
    },
    async ({ fileId, name, parentId }) => {
      try {
        const file = await client.restoreFile(fileId, name, parentId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'File restored', file }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Permanently Delete File
  // ===========================================================================
  server.tool(
    'box_permanently_delete_file',
    `Permanently delete a file from trash. This cannot be undone.

Args:
  - fileId: The ID of the file to permanently delete

Returns:
  Confirmation of permanent deletion.`,
    {
      fileId: z.string().describe('The ID of the file to permanently delete'),
    },
    async ({ fileId }) => {
      try {
        await client.permanentlyDeleteFile(fileId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `File ${fileId} permanently deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
