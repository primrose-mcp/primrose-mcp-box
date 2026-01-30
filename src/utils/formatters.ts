/**
 * Response Formatting Utilities
 *
 * Helpers for formatting tool responses in JSON or Markdown.
 */

import type {
  BoxFile,
  BoxFolder,
  BoxUser,
  BoxGroup,
  BoxCollaboration,
  BoxComment,
  BoxTask,
  BoxWebLink,
  BoxWebhook,
  BoxCollection,
  BoxMetadataTemplate,
  PaginatedResponse,
  ResponseFormat,
} from '../types/entities.js';
import { BoxApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 * Note: Index signature required for MCP SDK 1.25+ compatibility
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatError(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof BoxApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
    if (error.requestId) {
      message += ` [Request ID: ${error.requestId}]`;
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (isPaginatedResponse(data)) {
    return formatPaginatedAsMarkdown(data, entityType);
  }

  if (Array.isArray(data)) {
    return formatArrayAsMarkdown(data, entityType);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Type guard for paginated response
 */
function isPaginatedResponse(data: unknown): data is PaginatedResponse<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'items' in data &&
    Array.isArray((data as PaginatedResponse<unknown>).items)
  );
}

/**
 * Format paginated response as Markdown
 */
function formatPaginatedAsMarkdown(data: PaginatedResponse<unknown>, entityType: string): string {
  const lines: string[] = [];

  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');

  if (data.total !== undefined) {
    lines.push(`**Total:** ${data.total} | **Showing:** ${data.count}`);
  } else {
    lines.push(`**Showing:** ${data.count}`);
  }

  if (data.hasMore) {
    if (data.nextMarker) {
      lines.push(`**More available:** Yes (marker: \`${data.nextMarker}\`)`);
    } else if (data.nextOffset !== undefined) {
      lines.push(`**More available:** Yes (offset: ${data.nextOffset})`);
    }
  }
  lines.push('');

  if (data.items.length === 0) {
    lines.push('_No items found._');
    return lines.join('\n');
  }

  // Format items based on entity type
  switch (entityType) {
    case 'files':
      lines.push(formatFilesTable(data.items as BoxFile[]));
      break;
    case 'folders':
      lines.push(formatFoldersTable(data.items as BoxFolder[]));
      break;
    case 'users':
      lines.push(formatUsersTable(data.items as BoxUser[]));
      break;
    case 'groups':
      lines.push(formatGroupsTable(data.items as BoxGroup[]));
      break;
    case 'collaborations':
      lines.push(formatCollaborationsTable(data.items as BoxCollaboration[]));
      break;
    case 'comments':
      lines.push(formatCommentsTable(data.items as BoxComment[]));
      break;
    case 'tasks':
      lines.push(formatTasksTable(data.items as BoxTask[]));
      break;
    case 'webhooks':
      lines.push(formatWebhooksTable(data.items as BoxWebhook[]));
      break;
    case 'web_links':
      lines.push(formatWebLinksTable(data.items as BoxWebLink[]));
      break;
    case 'folder_items':
      lines.push(formatFolderItemsTable(data.items as (BoxFile | BoxFolder | BoxWebLink)[]));
      break;
    default:
      lines.push(formatGenericTable(data.items));
  }

  return lines.join('\n');
}

/**
 * Format files as Markdown table
 */
function formatFilesTable(files: BoxFile[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Size | Modified |');
  lines.push('|---|---|---|---|');

  for (const file of files) {
    const size = file.size ? formatBytes(file.size) : '-';
    const modified = file.modified_at ? formatDate(file.modified_at) : '-';
    lines.push(`| ${file.id} | ${file.name} | ${size} | ${modified} |`);
  }

  return lines.join('\n');
}

/**
 * Format folders as Markdown table
 */
function formatFoldersTable(folders: BoxFolder[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Items | Modified |');
  lines.push('|---|---|---|---|');

  for (const folder of folders) {
    const items = folder.item_collection?.total_count ?? '-';
    const modified = folder.modified_at ? formatDate(folder.modified_at) : '-';
    lines.push(`| ${folder.id} | ${folder.name} | ${items} | ${modified} |`);
  }

  return lines.join('\n');
}

/**
 * Format folder items as Markdown table
 */
function formatFolderItemsTable(items: (BoxFile | BoxFolder | BoxWebLink)[]): string {
  const lines: string[] = [];
  lines.push('| Type | ID | Name |');
  lines.push('|---|---|---|');

  for (const item of items) {
    const name = 'name' in item ? item.name || '-' : '-';
    lines.push(`| ${item.type} | ${item.id} | ${name} |`);
  }

  return lines.join('\n');
}

/**
 * Format users as Markdown table
 */
function formatUsersTable(users: BoxUser[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Login | Status |');
  lines.push('|---|---|---|---|');

  for (const user of users) {
    lines.push(`| ${user.id} | ${user.name || '-'} | ${user.login || '-'} | ${user.status || '-'} |`);
  }

  return lines.join('\n');
}

/**
 * Format groups as Markdown table
 */
function formatGroupsTable(groups: BoxGroup[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Type |');
  lines.push('|---|---|---|');

  for (const group of groups) {
    lines.push(`| ${group.id} | ${group.name || '-'} | ${group.group_type || '-'} |`);
  }

  return lines.join('\n');
}

/**
 * Format collaborations as Markdown table
 */
function formatCollaborationsTable(collaborations: BoxCollaboration[]): string {
  const lines: string[] = [];
  lines.push('| ID | User/Group | Role | Status |');
  lines.push('|---|---|---|---|');

  for (const collab of collaborations) {
    const accessibleBy = collab.accessible_by?.name || collab.invite_email || '-';
    lines.push(`| ${collab.id} | ${accessibleBy} | ${collab.role || '-'} | ${collab.status || '-'} |`);
  }

  return lines.join('\n');
}

/**
 * Format comments as Markdown table
 */
function formatCommentsTable(comments: BoxComment[]): string {
  const lines: string[] = [];
  lines.push('| ID | User | Message | Created |');
  lines.push('|---|---|---|---|');

  for (const comment of comments) {
    const user = comment.created_by?.name || '-';
    const message = (comment.message || '').slice(0, 50) + ((comment.message?.length || 0) > 50 ? '...' : '');
    const created = comment.created_at ? formatDate(comment.created_at) : '-';
    lines.push(`| ${comment.id} | ${user} | ${message} | ${created} |`);
  }

  return lines.join('\n');
}

/**
 * Format tasks as Markdown table
 */
function formatTasksTable(tasks: BoxTask[]): string {
  const lines: string[] = [];
  lines.push('| ID | Action | Due | Completed |');
  lines.push('|---|---|---|---|');

  for (const task of tasks) {
    const due = task.due_at ? formatDate(task.due_at) : '-';
    lines.push(`| ${task.id} | ${task.action || '-'} | ${due} | ${task.is_completed ? 'Yes' : 'No'} |`);
  }

  return lines.join('\n');
}

/**
 * Format webhooks as Markdown table
 */
function formatWebhooksTable(webhooks: BoxWebhook[]): string {
  const lines: string[] = [];
  lines.push('| ID | Target | Triggers | Address |');
  lines.push('|---|---|---|---|');

  for (const webhook of webhooks) {
    const target = webhook.target ? `${webhook.target.type}:${webhook.target.id}` : '-';
    const triggers = webhook.triggers?.slice(0, 3).join(', ') || '-';
    const address = webhook.address?.slice(0, 30) || '-';
    lines.push(`| ${webhook.id} | ${target} | ${triggers} | ${address}... |`);
  }

  return lines.join('\n');
}

/**
 * Format web links as Markdown table
 */
function formatWebLinksTable(webLinks: BoxWebLink[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | URL |');
  lines.push('|---|---|---|');

  for (const link of webLinks) {
    const url = link.url?.slice(0, 40) || '-';
    lines.push(`| ${link.id} | ${link.name || '-'} | ${url}... |`);
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5); // Limit columns

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => String(record[k] ?? '-'));
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format an array as Markdown
 */
function formatArrayAsMarkdown(data: unknown[], entityType: string): string {
  if (entityType === 'metadata_templates') {
    return formatMetadataTemplatesAsMarkdown(data as BoxMetadataTemplate[]);
  }
  if (entityType === 'collections') {
    return formatCollectionsAsMarkdown(data as BoxCollection[]);
  }
  return formatGenericTable(data);
}

/**
 * Format metadata templates as Markdown
 */
function formatMetadataTemplatesAsMarkdown(templates: BoxMetadataTemplate[]): string {
  const lines: string[] = [];

  for (const template of templates) {
    lines.push(`### ${template.displayName || template.templateKey}`);
    lines.push(`**Scope:** \`${template.scope}\` | **Key:** \`${template.templateKey}\``);
    lines.push('');

    if (template.fields && template.fields.length > 0) {
      lines.push('| Field | Type | Display Name |');
      lines.push('|---|---|---|');
      for (const field of template.fields) {
        lines.push(`| ${field.key} | ${field.type} | ${field.displayName || '-'} |`);
      }
    }
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * Format collections as Markdown
 */
function formatCollectionsAsMarkdown(collections: BoxCollection[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Type |');
  lines.push('|---|---|---|');

  for (const collection of collections) {
    lines.push(`| ${collection.id} | ${collection.name || '-'} | ${collection.collection_type || '-'} |`);
  }

  return lines.join('\n');
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (camelCase/snake_case to Title Case)
 */
function formatKey(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}

/**
 * Format bytes to human-readable string
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**
 * Format date to locale string
 */
function formatDate(dateString: string): string {
  try {
    return new Date(dateString).toLocaleString();
  } catch {
    return dateString;
  }
}
