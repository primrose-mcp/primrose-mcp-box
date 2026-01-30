/**
 * Advanced Tools
 *
 * MCP tools for Box advanced features: file requests, legal holds, retention policies,
 * sign requests, and zip downloads.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all advanced feature tools
 */
export function registerAdvancedTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // File Requests
  // ===========================================================================

  server.tool(
    'box_get_file_request',
    `Get details about a file request.

Args:
  - fileRequestId: The ID of the file request
  - format: Response format ('json' or 'markdown')

Returns:
  File request details.`,
    {
      fileRequestId: z.string().describe('The ID of the file request'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ fileRequestId, format }) => {
      try {
        const fileRequest = await client.getFileRequest(fileRequestId);
        return formatResponse(fileRequest, format, 'file_request');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'box_copy_file_request',
    `Copy a file request to a new folder.

Args:
  - fileRequestId: The ID of the file request to copy
  - folderId: The destination folder ID

Returns:
  The copied file request.`,
    {
      fileRequestId: z.string().describe('The ID of the file request to copy'),
      folderId: z.string().describe('The destination folder ID'),
    },
    async ({ fileRequestId, folderId }) => {
      try {
        const fileRequest = await client.copyFileRequest(fileRequestId, folderId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'File request copied', fileRequest }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'box_update_file_request',
    `Update a file request.

Args:
  - fileRequestId: The ID of the file request to update
  - title: New title
  - description: New description
  - status: New status ('active' or 'inactive')
  - isEmailRequired: Whether email is required
  - isDescriptionRequired: Whether description is required
  - expiresAt: Expiration date (ISO 8601)

Returns:
  The updated file request.`,
    {
      fileRequestId: z.string().describe('The ID of the file request'),
      title: z.string().optional().describe('New title'),
      description: z.string().optional().describe('New description'),
      status: z.enum(['active', 'inactive']).optional().describe('New status'),
      isEmailRequired: z.boolean().optional().describe('Whether email is required'),
      isDescriptionRequired: z.boolean().optional().describe('Whether description is required'),
      expiresAt: z.string().optional().describe('Expiration date (ISO 8601)'),
    },
    async ({ fileRequestId, title, description, status, isEmailRequired, isDescriptionRequired, expiresAt }) => {
      try {
        const fileRequest = await client.updateFileRequest(fileRequestId, {
          title,
          description,
          status,
          is_email_required: isEmailRequired,
          is_description_required: isDescriptionRequired,
          expires_at: expiresAt,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'File request updated', fileRequest }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'box_delete_file_request',
    `Delete a file request.

Args:
  - fileRequestId: The ID of the file request to delete

Returns:
  Confirmation of deletion.`,
    {
      fileRequestId: z.string().describe('The ID of the file request to delete'),
    },
    async ({ fileRequestId }) => {
      try {
        await client.deleteFileRequest(fileRequestId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `File request ${fileRequestId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Legal Hold Policies
  // ===========================================================================

  server.tool(
    'box_list_legal_hold_policies',
    `List all legal hold policies.

Args:
  - limit: Maximum number of policies to return
  - marker: Pagination marker
  - policyName: Filter by policy name
  - format: Response format ('json' or 'markdown')

Returns:
  List of legal hold policies.`,
    {
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      marker: z.string().optional().describe('Pagination marker'),
      policyName: z.string().optional().describe('Filter by policy name'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ limit, marker, policyName, format }) => {
      try {
        const policies = await client.listLegalHoldPolicies({ limit, marker, policy_name: policyName });
        return formatResponse(policies, format, 'legal_hold_policies');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'box_get_legal_hold_policy',
    `Get details about a legal hold policy.

Args:
  - policyId: The ID of the policy
  - format: Response format ('json' or 'markdown')

Returns:
  Legal hold policy details.`,
    {
      policyId: z.string().describe('The ID of the policy'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ policyId, format }) => {
      try {
        const policy = await client.getLegalHoldPolicy(policyId);
        return formatResponse(policy, format, 'legal_hold_policy');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'box_create_legal_hold_policy',
    `Create a legal hold policy.

Args:
  - policyName: Name for the policy
  - description: Description of the policy
  - filterStartedAt: Start date filter (ISO 8601)
  - filterEndedAt: End date filter (ISO 8601)
  - isOngoing: Whether the hold is ongoing

Returns:
  The created legal hold policy.`,
    {
      policyName: z.string().describe('Name for the policy'),
      description: z.string().optional().describe('Description of the policy'),
      filterStartedAt: z.string().optional().describe('Start date filter (ISO 8601)'),
      filterEndedAt: z.string().optional().describe('End date filter (ISO 8601)'),
      isOngoing: z.boolean().optional().describe('Whether the hold is ongoing'),
    },
    async ({ policyName, description, filterStartedAt, filterEndedAt, isOngoing }) => {
      try {
        const policy = await client.createLegalHoldPolicy(policyName, {
          description,
          filter_started_at: filterStartedAt,
          filter_ended_at: filterEndedAt,
          is_ongoing: isOngoing,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Legal hold policy created', policy }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'box_delete_legal_hold_policy',
    `Delete a legal hold policy.

Args:
  - policyId: The ID of the policy to delete

Returns:
  Confirmation of deletion.`,
    {
      policyId: z.string().describe('The ID of the policy to delete'),
    },
    async ({ policyId }) => {
      try {
        await client.deleteLegalHoldPolicy(policyId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Legal hold policy ${policyId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Retention Policies
  // ===========================================================================

  server.tool(
    'box_list_retention_policies',
    `List all retention policies.

Args:
  - limit: Maximum number of policies to return
  - marker: Pagination marker
  - policyName: Filter by policy name
  - policyType: Filter by policy type ('finite' or 'indefinite')
  - format: Response format ('json' or 'markdown')

Returns:
  List of retention policies.`,
    {
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      marker: z.string().optional().describe('Pagination marker'),
      policyName: z.string().optional().describe('Filter by policy name'),
      policyType: z.enum(['finite', 'indefinite']).optional().describe('Filter by policy type'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ limit, marker, policyName, policyType, format }) => {
      try {
        const policies = await client.listRetentionPolicies({ limit, marker, policy_name: policyName, policy_type: policyType });
        return formatResponse(policies, format, 'retention_policies');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'box_get_retention_policy',
    `Get details about a retention policy.

Args:
  - policyId: The ID of the policy
  - format: Response format ('json' or 'markdown')

Returns:
  Retention policy details.`,
    {
      policyId: z.string().describe('The ID of the policy'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ policyId, format }) => {
      try {
        const policy = await client.getRetentionPolicy(policyId);
        return formatResponse(policy, format, 'retention_policy');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Sign Requests
  // ===========================================================================

  server.tool(
    'box_list_sign_requests',
    `List all Box Sign requests.

Args:
  - limit: Maximum number of requests to return
  - marker: Pagination marker
  - format: Response format ('json' or 'markdown')

Returns:
  List of sign requests.`,
    {
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      marker: z.string().optional().describe('Pagination marker'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ limit, marker, format }) => {
      try {
        const requests = await client.listSignRequests({ limit, marker });
        return formatResponse(requests, format, 'sign_requests');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'box_get_sign_request',
    `Get details about a Box Sign request.

Args:
  - signRequestId: The ID of the sign request
  - format: Response format ('json' or 'markdown')

Returns:
  Sign request details.`,
    {
      signRequestId: z.string().describe('The ID of the sign request'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ signRequestId, format }) => {
      try {
        const request = await client.getSignRequest(signRequestId);
        return formatResponse(request, format, 'sign_request');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'box_create_sign_request',
    `Create a Box Sign request.

Args:
  - sourceFileIds: Comma-separated list of file IDs to sign
  - signerEmails: Comma-separated list of signer email addresses
  - parentFolderId: Folder ID to store signed documents
  - emailSubject: Subject line for the sign request email
  - emailMessage: Message body for the sign request email
  - name: Name for the sign request
  - daysValid: Number of days the request is valid

Returns:
  The created sign request.`,
    {
      sourceFileIds: z.string().describe('Comma-separated list of file IDs'),
      signerEmails: z.string().describe('Comma-separated list of signer emails'),
      parentFolderId: z.string().describe('Folder ID for signed documents'),
      emailSubject: z.string().optional().describe('Email subject'),
      emailMessage: z.string().optional().describe('Email message'),
      name: z.string().optional().describe('Name for the request'),
      daysValid: z.number().int().optional().describe('Days the request is valid'),
    },
    async ({ sourceFileIds, signerEmails, parentFolderId, emailSubject, emailMessage, name, daysValid }) => {
      try {
        const sourceFiles = sourceFileIds.split(',').map(id => ({ id: id.trim() }));
        const signers = signerEmails.split(',').map(email => ({ email: email.trim() }));

        const request = await client.createSignRequest(sourceFiles, signers, parentFolderId, {
          email_subject: emailSubject,
          email_message: emailMessage,
          name,
          days_valid: daysValid,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Sign request created', request }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'box_cancel_sign_request',
    `Cancel a Box Sign request.

Args:
  - signRequestId: The ID of the sign request to cancel

Returns:
  The cancelled sign request.`,
    {
      signRequestId: z.string().describe('The ID of the sign request to cancel'),
    },
    async ({ signRequestId }) => {
      try {
        const request = await client.cancelSignRequest(signRequestId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Sign request cancelled', request }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'box_resend_sign_request',
    `Resend a Box Sign request to signers.

Args:
  - signRequestId: The ID of the sign request to resend

Returns:
  Confirmation of resend.`,
    {
      signRequestId: z.string().describe('The ID of the sign request to resend'),
    },
    async ({ signRequestId }) => {
      try {
        await client.resendSignRequest(signRequestId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Sign request ${signRequestId} resent` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Sign Templates
  // ===========================================================================

  server.tool(
    'box_list_sign_templates',
    `List all Box Sign templates.

Args:
  - limit: Maximum number of templates to return
  - marker: Pagination marker
  - format: Response format ('json' or 'markdown')

Returns:
  List of sign templates.`,
    {
      limit: z.number().int().min(1).max(1000).default(100).describe('Maximum number to return'),
      marker: z.string().optional().describe('Pagination marker'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ limit, marker, format }) => {
      try {
        const templates = await client.listSignTemplates({ limit, marker });
        return formatResponse(templates, format, 'sign_templates');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  server.tool(
    'box_get_sign_template',
    `Get details about a Box Sign template.

Args:
  - templateId: The ID of the sign template
  - format: Response format ('json' or 'markdown')

Returns:
  Sign template details.`,
    {
      templateId: z.string().describe('The ID of the sign template'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ templateId, format }) => {
      try {
        const template = await client.getSignTemplate(templateId);
        return formatResponse(template, format, 'sign_template');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Zip Downloads
  // ===========================================================================

  server.tool(
    'box_create_zip_download',
    `Create a zip download for multiple files and folders.

Args:
  - items: JSON array of items to include: [{"type": "file", "id": "123"}, {"type": "folder", "id": "456"}]
  - downloadFileName: Optional name for the zip file

Returns:
  Download URL and status URL.`,
    {
      items: z.string().describe('JSON array of items to include'),
      downloadFileName: z.string().optional().describe('Name for the zip file'),
    },
    async ({ items, downloadFileName }) => {
      try {
        const itemList = JSON.parse(items) as { type: 'file' | 'folder'; id: string }[];
        const result = await client.createZipDownload(itemList, downloadFileName);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Zip download created', ...result }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
