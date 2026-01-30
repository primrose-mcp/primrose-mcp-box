# Box MCP Server

A Model Context Protocol (MCP) server that enables AI assistants to interact with Box. Manage files, folders, collaborations, metadata, and enterprise content with secure cloud storage capabilities.

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-6366f1)](https://primrose.dev/mcp/box)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**[View on Primrose](https://primrose.dev/mcp/box)** | **[Documentation](https://primrose.dev/docs)**

---

## Features

- **Files** - Upload, download, copy, move, and manage files
- **Folders** - Create, organize, and navigate folder structures
- **Users** - Manage user accounts and settings
- **Groups** - Create and manage user groups
- **Collaborations** - Share files and folders with collaborators
- **Comments** - Add and manage comments on files
- **Tasks** - Create and assign tasks on files
- **Search** - Full-text search across content
- **Metadata** - Apply and manage metadata templates
- **Webhooks** - Configure real-time event notifications
- **Events** - Monitor user and enterprise events
- **Shared Links** - Create and manage shared links
- **Web Links** - Manage web link bookmarks
- **Collections** - Organize content into collections
- **Advanced** - Retention policies, legal holds, and more

## Quick Start

### Using Primrose SDK (Recommended)

The fastest way to get started is with the [Primrose SDK](https://github.com/primrose-mcp/primrose-sdk), which handles authentication and provides tool definitions formatted for your LLM provider.

```bash
npm install primrose-mcp
```

```typescript
import { Primrose } from 'primrose-mcp';

const primrose = new Primrose({
  apiKey: 'prm_xxxxx',
  provider: 'anthropic', // or 'openai', 'google', 'amazon', etc.
});

// List available Box tools
const tools = await primrose.listTools({ mcpServer: 'box' });

// Call a tool
const result = await primrose.callTool('box_get_file', {
  fileId: '123456789',
  format: 'json'
});
```

[Get your Primrose API key](https://primrose.dev) to start building.

### Manual Installation

If you prefer to self-host, you can deploy this MCP server directly to Cloudflare Workers.

```bash
git clone https://github.com/primrose-mcp/primrose-mcp-box.git
cd primrose-mcp-box
bun install
bun run deploy
```

## Configuration

This server uses a multi-tenant architecture where credentials are passed via request headers.

### Required Headers

| Header | Description |
|--------|-------------|
| `X-Box-Access-Token` | Box OAuth access token |

### Optional Headers

| Header | Description |
|--------|-------------|
| `X-Box-Base-URL` | Override the default Box API base URL |

### Getting Credentials

1. Create a Box application at the [Box Developer Console](https://app.box.com/developers/console)
2. Configure OAuth 2.0 authentication
3. Implement the OAuth flow to obtain access tokens
4. For server-to-server auth, use JWT or Client Credentials Grant

## Available Tools

### Files
- `box_get_file` - Get file information
- `box_download_file` - Download file content
- `box_upload_file` - Upload a new file
- `box_update_file` - Update file metadata
- `box_copy_file` - Copy a file
- `box_delete_file` - Delete a file

### Folders
- `box_get_folder` - Get folder information
- `box_list_folder_items` - List folder contents
- `box_create_folder` - Create a new folder
- `box_update_folder` - Update folder metadata
- `box_copy_folder` - Copy a folder
- `box_delete_folder` - Delete a folder

### Search
- `box_search` - Search for files and folders

### Collaborations
- `box_list_collaborations` - List collaborations
- `box_create_collaboration` - Add a collaborator
- `box_update_collaboration` - Update collaboration
- `box_delete_collaboration` - Remove a collaborator

### Users
- `box_get_current_user` - Get current user
- `box_list_users` - List enterprise users
- `box_get_user` - Get user details

### Metadata
- `box_list_metadata_templates` - List templates
- `box_get_file_metadata` - Get file metadata
- `box_set_file_metadata` - Set file metadata

### Shared Links
- `box_create_shared_link` - Create a shared link
- `box_get_shared_link` - Get shared link info

### Webhooks
- `box_list_webhooks` - List webhooks
- `box_create_webhook` - Create a webhook
- `box_delete_webhook` - Delete a webhook

## Development

```bash
bun run dev
bun run typecheck
bun run lint
bun run inspector
```

## Related Resources

- [Primrose SDK](https://github.com/primrose-mcp/primrose-sdk)
- [Box API Documentation](https://developer.box.com/reference/)
- [Model Context Protocol](https://modelcontextprotocol.io)

## License

MIT License - see [LICENSE](LICENSE) for details.
