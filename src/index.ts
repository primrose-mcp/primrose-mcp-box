/**
 * Box MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 * It supports both stateless (McpServer) and stateful (McpAgent) modes.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (OAuth tokens) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers.
 *
 * Required Headers:
 * - X-Box-Access-Token: OAuth access token for Box API
 *
 * Optional Headers:
 * - X-Box-Base-URL: Override the default Box API base URL
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createBoxClient } from './client.js';
import {
  registerFileTools,
  registerFolderTools,
  registerUserTools,
  registerGroupTools,
  registerCollaborationTools,
  registerCommentTools,
  registerTaskTools,
  registerSearchTools,
  registerMetadataTools,
  registerWebhookTools,
  registerEventTools,
  registerSharedLinkTools,
  registerWebLinkTools,
  registerCollectionTools,
  registerAdvancedTools,
} from './tools/index.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-box';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 *
 * NOTE: For multi-tenant deployments, use the stateless mode (Option 2) instead.
 * The stateful McpAgent is better suited for single-tenant deployments where
 * credentials can be stored as wrangler secrets.
 *
 * @deprecated For multi-tenant support, use stateless mode with per-request credentials
 */
export class BoxMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-Box-Access-Token header instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides credentials via headers, allowing
 * a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Create client with tenant-specific credentials
  const client = createBoxClient(credentials);

  // Register all tools
  registerFileTools(server, client);
  registerFolderTools(server, client);
  registerUserTools(server, client);
  registerGroupTools(server, client);
  registerCollaborationTools(server, client);
  registerCommentTools(server, client);
  registerTaskTools(server, client);
  registerSearchTools(server, client);
  registerMetadataTools(server, client);
  registerWebhookTools(server, client);
  registerEventTools(server, client);
  registerSharedLinkTools(server, client);
  registerWebLinkTools(server, client);
  registerCollectionTools(server, client);
  registerAdvancedTools(server, client);

  // Test connection tool
  server.tool('box_test_connection', 'Test the connection to the Box API', {}, async () => {
    try {
      const result = await client.testConnection();
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  });

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ==========================================================================
    // Stateless MCP with Streamable HTTP (Recommended for multi-tenant)
    // ==========================================================================
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: ['X-Box-Access-Token'],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Import and use createMcpHandler for streamable HTTP
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Multi-tenant Box MCP Server',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass tenant credentials via request headers',
          required_headers: {
            'X-Box-Access-Token': 'OAuth access token for Box API',
          },
          optional_headers: {
            'X-Box-Base-URL': 'Override the default Box API base URL (default: https://api.box.com/2.0)',
          },
        },
        tools: {
          total: 'Over 100 tools covering all major Box API endpoints',
          categories: [
            'Files (upload, download, copy, move, delete, versions, thumbnails)',
            'Folders (create, list, copy, delete, trash)',
            'Users (create, update, delete, list)',
            'Groups (create, update, delete, memberships)',
            'Collaborations (sharing with users and groups)',
            'Comments (create, reply, update, delete)',
            'Tasks (create, assign, update)',
            'Search (content and metadata search)',
            'Metadata (templates and instances)',
            'Webhooks (create, update, delete)',
            'Events (user and admin events)',
            'Shared Links (create, update, remove)',
            'Web Links (bookmarks)',
            'Collections (favorites)',
            'Advanced (file requests, legal holds, retention, Box Sign, zip downloads)',
          ],
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
