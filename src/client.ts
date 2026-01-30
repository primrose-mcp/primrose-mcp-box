/**
 * Box API Client
 *
 * Comprehensive client for the Box API.
 * Base URL: https://api.box.com/2.0
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different OAuth tokens.
 */

import type {
  BoxFile,
  BoxFileVersion,
  BoxFolder,
  BoxUser,
  BoxGroup,
  BoxGroupMembership,
  BoxCollaboration,
  BoxComment,
  BoxTask,
  BoxTaskAssignment,
  BoxWebLink,
  BoxWebhook,
  BoxEvent,
  BoxMetadataTemplate,
  BoxMetadataInstance,
  BoxCollection,
  BoxSearchResult,
  BoxRecentItem,
  BoxFileRequest,
  BoxFolderLock,
  BoxLegalHoldPolicy,
  BoxLegalHoldPolicyAssignment,
  BoxRetentionPolicy,
  BoxSignRequest,
  BoxSignTemplate,
  PaginatedResponse,
  PaginationParams,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import {
  AuthenticationError,
  BoxApiError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  RateLimitError,
} from './utils/errors.js';

// =============================================================================
// Configuration
// =============================================================================

const API_BASE_URL = 'https://api.box.com/2.0';
const UPLOAD_BASE_URL = 'https://upload.box.com/api/2.0';

// =============================================================================
// Box Client Interface
// =============================================================================

export interface BoxClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // Files
  getFile(fileId: string, fields?: string[]): Promise<BoxFile>;
  downloadFile(fileId: string): Promise<ArrayBuffer>;
  uploadFile(folderId: string, filename: string, content: string | ArrayBuffer): Promise<BoxFile>;
  uploadFileVersion(fileId: string, content: string | ArrayBuffer): Promise<BoxFile>;
  updateFile(fileId: string, updates: { name?: string; description?: string; parent?: { id: string }; tags?: string[] }): Promise<BoxFile>;
  copyFile(fileId: string, parentId: string, name?: string): Promise<BoxFile>;
  deleteFile(fileId: string): Promise<void>;
  getFileVersions(fileId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxFileVersion>>;
  promoteFileVersion(fileId: string, versionId: string): Promise<BoxFileVersion>;
  deleteFileVersion(fileId: string, versionId: string): Promise<void>;
  getFileThumbnail(fileId: string, extension: 'png' | 'jpg', minHeight?: number, minWidth?: number): Promise<ArrayBuffer>;
  getFileComments(fileId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxComment>>;
  getFileTasks(fileId: string): Promise<PaginatedResponse<BoxTask>>;
  getFileCollaborations(fileId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxCollaboration>>;
  getTrashedFile(fileId: string): Promise<BoxFile>;
  restoreFile(fileId: string, name?: string, parentId?: string): Promise<BoxFile>;
  permanentlyDeleteFile(fileId: string): Promise<void>;

  // Folders
  getFolder(folderId: string, fields?: string[]): Promise<BoxFolder>;
  getFolderItems(folderId: string, params?: PaginationParams & { fields?: string[] }): Promise<PaginatedResponse<BoxFile | BoxFolder | BoxWebLink>>;
  createFolder(parentId: string, name: string): Promise<BoxFolder>;
  updateFolder(folderId: string, updates: { name?: string; description?: string; parent?: { id: string }; sync_state?: string; tags?: string[] }): Promise<BoxFolder>;
  copyFolder(folderId: string, parentId: string, name?: string): Promise<BoxFolder>;
  deleteFolder(folderId: string, recursive?: boolean): Promise<void>;
  getFolderCollaborations(folderId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxCollaboration>>;
  getTrashedFolder(folderId: string): Promise<BoxFolder>;
  restoreFolder(folderId: string, name?: string, parentId?: string): Promise<BoxFolder>;
  permanentlyDeleteFolder(folderId: string): Promise<void>;
  getTrashedItems(params?: PaginationParams): Promise<PaginatedResponse<BoxFile | BoxFolder | BoxWebLink>>;

  // Folder Locks
  getFolderLocks(folderId: string): Promise<PaginatedResponse<BoxFolderLock>>;
  createFolderLock(folderId: string): Promise<BoxFolderLock>;
  deleteFolderLock(lockId: string): Promise<void>;

  // Users
  getCurrentUser(fields?: string[]): Promise<BoxUser>;
  getUser(userId: string, fields?: string[]): Promise<BoxUser>;
  listUsers(params?: PaginationParams & { filter_term?: string; user_type?: string }): Promise<PaginatedResponse<BoxUser>>;
  createUser(login: string, name: string, options?: { role?: string; language?: string; is_sync_enabled?: boolean; job_title?: string; phone?: string; address?: string; space_amount?: number; tracking_codes?: { type: string; name: string; value: string }[]; can_see_managed_users?: boolean; timezone?: string; is_exempt_from_device_limits?: boolean; is_exempt_from_login_verification?: boolean; is_external_collab_restricted?: boolean; is_platform_access_only?: boolean; external_app_user_id?: string }): Promise<BoxUser>;
  updateUser(userId: string, updates: { name?: string; login?: string; role?: string; language?: string; is_sync_enabled?: boolean; job_title?: string; phone?: string; address?: string; space_amount?: number; tracking_codes?: { type: string; name: string; value: string }[]; can_see_managed_users?: boolean; timezone?: string; is_exempt_from_device_limits?: boolean; is_exempt_from_login_verification?: boolean; is_external_collab_restricted?: boolean; notify?: boolean; enterprise?: string; status?: string }): Promise<BoxUser>;
  deleteUser(userId: string, notify?: boolean, force?: boolean): Promise<void>;

  // Groups
  listGroups(params?: PaginationParams & { filter_term?: string }): Promise<PaginatedResponse<BoxGroup>>;
  getGroup(groupId: string, fields?: string[]): Promise<BoxGroup>;
  createGroup(name: string, options?: { provenance?: string; external_sync_identifier?: string; description?: string; invitability_level?: string; member_viewability_level?: string }): Promise<BoxGroup>;
  updateGroup(groupId: string, updates: { name?: string; provenance?: string; external_sync_identifier?: string; description?: string; invitability_level?: string; member_viewability_level?: string }): Promise<BoxGroup>;
  deleteGroup(groupId: string): Promise<void>;
  getGroupMemberships(groupId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxGroupMembership>>;
  getGroupCollaborations(groupId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxCollaboration>>;

  // Group Memberships
  getGroupMembership(membershipId: string, fields?: string[]): Promise<BoxGroupMembership>;
  addUserToGroup(userId: string, groupId: string, role?: 'member' | 'admin'): Promise<BoxGroupMembership>;
  updateGroupMembership(membershipId: string, role: 'member' | 'admin'): Promise<BoxGroupMembership>;
  removeUserFromGroup(membershipId: string): Promise<void>;
  getUserMemberships(userId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxGroupMembership>>;

  // Collaborations
  getCollaboration(collaborationId: string, fields?: string[]): Promise<BoxCollaboration>;
  createCollaboration(itemId: string, itemType: 'file' | 'folder', accessibleBy: { type: 'user' | 'group'; id?: string; login?: string }, role: string, options?: { can_view_path?: boolean; expires_at?: string; is_access_only?: boolean }): Promise<BoxCollaboration>;
  updateCollaboration(collaborationId: string, role: string, options?: { can_view_path?: boolean; expires_at?: string; status?: string }): Promise<BoxCollaboration>;
  deleteCollaboration(collaborationId: string): Promise<void>;
  getPendingCollaborations(params?: PaginationParams): Promise<PaginatedResponse<BoxCollaboration>>;

  // Comments
  getComment(commentId: string, fields?: string[]): Promise<BoxComment>;
  createComment(fileId: string, message: string, taggedMessage?: string): Promise<BoxComment>;
  replyToComment(commentId: string, message: string, taggedMessage?: string): Promise<BoxComment>;
  updateComment(commentId: string, message: string): Promise<BoxComment>;
  deleteComment(commentId: string): Promise<void>;

  // Tasks
  getTask(taskId: string): Promise<BoxTask>;
  createTask(fileId: string, options?: { action?: 'review' | 'complete'; message?: string; due_at?: string; completion_rule?: 'all_assignees' | 'any_assignee' }): Promise<BoxTask>;
  updateTask(taskId: string, updates: { action?: 'review' | 'complete'; message?: string; due_at?: string; completion_rule?: 'all_assignees' | 'any_assignee' }): Promise<BoxTask>;
  deleteTask(taskId: string): Promise<void>;
  getTaskAssignments(taskId: string): Promise<PaginatedResponse<BoxTaskAssignment>>;

  // Task Assignments
  getTaskAssignment(assignmentId: string): Promise<BoxTaskAssignment>;
  createTaskAssignment(taskId: string, userId: string): Promise<BoxTaskAssignment>;
  updateTaskAssignment(assignmentId: string, updates: { message?: string; resolution_state?: 'completed' | 'incomplete' | 'approved' | 'rejected' }): Promise<BoxTaskAssignment>;
  deleteTaskAssignment(assignmentId: string): Promise<void>;

  // Web Links
  getWebLink(webLinkId: string): Promise<BoxWebLink>;
  createWebLink(folderId: string, url: string, options?: { name?: string; description?: string }): Promise<BoxWebLink>;
  updateWebLink(webLinkId: string, updates: { url?: string; name?: string; description?: string; parent?: { id: string } }): Promise<BoxWebLink>;
  deleteWebLink(webLinkId: string): Promise<void>;
  getTrashedWebLink(webLinkId: string): Promise<BoxWebLink>;
  restoreWebLink(webLinkId: string, name?: string, parentId?: string): Promise<BoxWebLink>;
  permanentlyDeleteWebLink(webLinkId: string): Promise<void>;

  // Shared Links
  getSharedItem(sharedLink: string, password?: string): Promise<BoxFile | BoxFolder | BoxWebLink>;
  createFileSharedLink(fileId: string, options?: { access?: 'open' | 'company' | 'collaborators'; password?: string; unshared_at?: string; permissions?: { can_download?: boolean; can_preview?: boolean; can_edit?: boolean } }): Promise<BoxFile>;
  createFolderSharedLink(folderId: string, options?: { access?: 'open' | 'company' | 'collaborators'; password?: string; unshared_at?: string; permissions?: { can_download?: boolean; can_preview?: boolean; can_edit?: boolean } }): Promise<BoxFolder>;
  removeFileSharedLink(fileId: string): Promise<BoxFile>;
  removeFolderSharedLink(folderId: string): Promise<BoxFolder>;

  // Search
  search(query: string, options?: { type?: string; ancestor_folder_ids?: string[]; file_extensions?: string[]; content_types?: string[]; created_at_range?: string[]; updated_at_range?: string[]; size_range?: number[]; owner_user_ids?: string[]; trash_content?: 'non_trashed_only' | 'trashed_only' | 'all_items'; limit?: number; offset?: number; fields?: string[]; sort?: string; direction?: 'ASC' | 'DESC' }): Promise<BoxSearchResult>;

  // Metadata Templates
  listEnterpriseMetadataTemplates(params?: PaginationParams): Promise<PaginatedResponse<BoxMetadataTemplate>>;
  listGlobalMetadataTemplates(params?: PaginationParams): Promise<PaginatedResponse<BoxMetadataTemplate>>;
  getMetadataTemplate(scope: string, templateKey: string): Promise<BoxMetadataTemplate>;
  getMetadataTemplateById(templateId: string): Promise<BoxMetadataTemplate>;
  createMetadataTemplate(scope: string, templateKey: string, displayName: string, fields?: { type: string; key: string; displayName?: string; description?: string; hidden?: boolean; options?: { key: string }[] }[], options?: { hidden?: boolean; copyInstanceOnItemCopy?: boolean }): Promise<BoxMetadataTemplate>;
  updateMetadataTemplate(scope: string, templateKey: string, operations: { op: 'addEnumOption' | 'addField' | 'editEnumOption' | 'editField' | 'editTemplate' | 'removeEnumOption' | 'removeField' | 'reorderEnumOptions' | 'reorderFields'; fieldKey?: string; data?: Record<string, unknown>; fieldKeys?: string[]; enumOptionKey?: string; enumOptionKeys?: string[]; multiSelectOptionKey?: string; multiSelectOptionKeys?: string[] }[]): Promise<BoxMetadataTemplate>;
  deleteMetadataTemplate(scope: string, templateKey: string): Promise<void>;

  // Metadata Instances
  listFileMetadata(fileId: string): Promise<BoxMetadataInstance[]>;
  getFileMetadata(fileId: string, scope: string, templateKey: string): Promise<BoxMetadataInstance>;
  createFileMetadata(fileId: string, scope: string, templateKey: string, metadata: Record<string, unknown>): Promise<BoxMetadataInstance>;
  updateFileMetadata(fileId: string, scope: string, templateKey: string, operations: { op: 'add' | 'replace' | 'remove' | 'test' | 'move' | 'copy'; path: string; value?: unknown; from?: string }[]): Promise<BoxMetadataInstance>;
  deleteFileMetadata(fileId: string, scope: string, templateKey: string): Promise<void>;
  listFolderMetadata(folderId: string): Promise<BoxMetadataInstance[]>;
  getFolderMetadata(folderId: string, scope: string, templateKey: string): Promise<BoxMetadataInstance>;
  createFolderMetadata(folderId: string, scope: string, templateKey: string, metadata: Record<string, unknown>): Promise<BoxMetadataInstance>;
  updateFolderMetadata(folderId: string, scope: string, templateKey: string, operations: { op: 'add' | 'replace' | 'remove' | 'test' | 'move' | 'copy'; path: string; value?: unknown; from?: string }[]): Promise<BoxMetadataInstance>;
  deleteFolderMetadata(folderId: string, scope: string, templateKey: string): Promise<void>;

  // Collections
  listCollections(): Promise<BoxCollection[]>;
  getCollectionItems(collectionId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxFile | BoxFolder | BoxWebLink>>;
  addFileToCollection(fileId: string, collectionId: string): Promise<BoxFile>;
  removeFileFromCollection(fileId: string, collectionId: string): Promise<BoxFile>;
  addFolderToCollection(folderId: string, collectionId: string): Promise<BoxFolder>;
  removeFolderFromCollection(folderId: string, collectionId: string): Promise<BoxFolder>;

  // Webhooks
  listWebhooks(params?: PaginationParams): Promise<PaginatedResponse<BoxWebhook>>;
  getWebhook(webhookId: string): Promise<BoxWebhook>;
  createWebhook(targetId: string, targetType: 'file' | 'folder', address: string, triggers: string[]): Promise<BoxWebhook>;
  updateWebhook(webhookId: string, updates: { address?: string; triggers?: string[] }): Promise<BoxWebhook>;
  deleteWebhook(webhookId: string): Promise<void>;

  // Events
  getEvents(options?: { stream_type?: 'all' | 'changes' | 'sync' | 'admin_logs' | 'admin_logs_streaming'; stream_position?: string; limit?: number; event_type?: string[]; created_after?: string; created_before?: string }): Promise<{ chunk_size: number; next_stream_position: string; entries: BoxEvent[] }>;

  // Recent Items
  getRecentItems(params?: PaginationParams & { fields?: string[] }): Promise<PaginatedResponse<BoxRecentItem>>;

  // File Requests
  getFileRequest(fileRequestId: string): Promise<BoxFileRequest>;
  copyFileRequest(fileRequestId: string, folderId: string): Promise<BoxFileRequest>;
  updateFileRequest(fileRequestId: string, updates: { title?: string; description?: string; status?: 'active' | 'inactive'; is_email_required?: boolean; is_description_required?: boolean; expires_at?: string }): Promise<BoxFileRequest>;
  deleteFileRequest(fileRequestId: string): Promise<void>;

  // Legal Holds
  listLegalHoldPolicies(params?: PaginationParams & { policy_name?: string }): Promise<PaginatedResponse<BoxLegalHoldPolicy>>;
  getLegalHoldPolicy(policyId: string): Promise<BoxLegalHoldPolicy>;
  createLegalHoldPolicy(policyName: string, options?: { description?: string; filter_started_at?: string; filter_ended_at?: string; is_ongoing?: boolean }): Promise<BoxLegalHoldPolicy>;
  updateLegalHoldPolicy(policyId: string, updates: { policy_name?: string; description?: string; release_notes?: string }): Promise<BoxLegalHoldPolicy>;
  deleteLegalHoldPolicy(policyId: string): Promise<void>;
  listLegalHoldPolicyAssignments(policyId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxLegalHoldPolicyAssignment>>;
  assignLegalHoldPolicy(policyId: string, assignToId: string, assignToType: 'file' | 'file_version' | 'folder' | 'user'): Promise<BoxLegalHoldPolicyAssignment>;
  getLegalHoldPolicyAssignment(assignmentId: string): Promise<BoxLegalHoldPolicyAssignment>;
  deleteLegalHoldPolicyAssignment(assignmentId: string): Promise<void>;

  // Retention Policies
  listRetentionPolicies(params?: PaginationParams & { policy_name?: string; policy_type?: string; created_by_user_id?: string }): Promise<PaginatedResponse<BoxRetentionPolicy>>;
  getRetentionPolicy(policyId: string, fields?: string[]): Promise<BoxRetentionPolicy>;
  createRetentionPolicy(policyName: string, policyType: 'finite' | 'indefinite', dispositionAction: 'permanently_delete' | 'remove_retention', options?: { retention_length?: string; retention_type?: 'modifiable' | 'non_modifiable'; description?: string; can_owner_extend_retention?: boolean; are_owners_notified?: boolean; custom_notification_recipients?: { type: 'user'; id: string }[] }): Promise<BoxRetentionPolicy>;
  updateRetentionPolicy(policyId: string, updates: { policy_name?: string; description?: string; disposition_action?: string; retention_type?: string; retention_length?: string; status?: string }): Promise<BoxRetentionPolicy>;
  deleteRetentionPolicy(policyId: string): Promise<void>;

  // Sign Requests
  listSignRequests(params?: PaginationParams): Promise<PaginatedResponse<BoxSignRequest>>;
  getSignRequest(signRequestId: string): Promise<BoxSignRequest>;
  createSignRequest(sourceFiles: { id: string; type?: 'file' }[], signers: { email: string; role?: 'signer' | 'approver' | 'final_copy_reader'; is_in_person?: boolean; order?: number; redirect_url?: string; declined_redirect_url?: string; login_required?: boolean; password?: string; signer_group_id?: string }[], parentFolderId: string, options?: { is_document_preparation_needed?: boolean; redirect_url?: string; declined_redirect_url?: string; are_text_signatures_enabled?: boolean; email_subject?: string; email_message?: string; are_reminders_enabled?: boolean; name?: string; prefill_tags?: { document_tag_id?: string; text_value?: string; checkbox_value?: boolean; date_value?: string }[]; days_valid?: number; external_id?: string; is_phone_verification_required_to_view?: boolean; template_id?: string }): Promise<BoxSignRequest>;
  cancelSignRequest(signRequestId: string): Promise<BoxSignRequest>;
  resendSignRequest(signRequestId: string): Promise<void>;

  // Sign Templates
  listSignTemplates(params?: PaginationParams): Promise<PaginatedResponse<BoxSignTemplate>>;
  getSignTemplate(templateId: string): Promise<BoxSignTemplate>;

  // Zip Downloads
  createZipDownload(items: { type: 'file' | 'folder'; id: string }[], downloadFileName?: string): Promise<{ download_url: string; status_url: string; expires_at: string; name_conflicts: { id: string; type: string; original_name: string; download_name: string }[] }>;
}

// =============================================================================
// Box Client Implementation
// =============================================================================

class BoxClientImpl implements BoxClient {
  private credentials: TenantCredentials;
  private baseUrl: string;
  private uploadUrl: string;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
    this.baseUrl = credentials.baseUrl || API_BASE_URL;
    this.uploadUrl = UPLOAD_BASE_URL;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    if (this.credentials.accessToken) {
      return {
        'Authorization': `Bearer ${this.credentials.accessToken}`,
        'Content-Type': 'application/json',
      };
    }

    throw new AuthenticationError(
      'No credentials provided. Include X-Box-Access-Token header.'
    );
  }

  private async request<T>(endpoint: string, options: RequestInit = {}, useUploadUrl = false): Promise<T> {
    const base = useUploadUrl ? this.uploadUrl : this.baseUrl;
    const url = `${base}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    const requestId = response.headers.get('box-request-id') || undefined;

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? parseInt(retryAfter, 10) : 60, requestId);
    }

    // Handle authentication errors
    if (response.status === 401) {
      throw new AuthenticationError('Authentication failed. Check your Box access token.');
    }

    // Handle forbidden
    if (response.status === 403) {
      const errorBody = await response.text();
      let message = 'Access forbidden';
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || errorJson.error || message;
      } catch {
        // Use default message
      }
      throw new ForbiddenError(message);
    }

    // Handle not found
    if (response.status === 404) {
      throw new NotFoundError('Resource', endpoint);
    }

    // Handle conflict
    if (response.status === 409) {
      const errorBody = await response.text();
      let message = 'Conflict';
      let conflictingItemId: string | undefined;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || errorJson.error || message;
        conflictingItemId = errorJson.context_info?.conflicts?.[0]?.id;
      } catch {
        // Use default message
      }
      throw new ConflictError(message, conflictingItemId);
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = await response.text();
      let message = `Box API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || errorJson.error || message;
      } catch {
        // Use default message
      }
      throw new BoxApiError(message, response.status, 'BOX_ERROR', false, requestId);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  private async requestBinary(endpoint: string, options: RequestInit = {}): Promise<ArrayBuffer> {
    const url = `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    const requestId = response.headers.get('box-request-id') || undefined;

    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? parseInt(retryAfter, 10) : 60, requestId);
    }

    if (response.status === 401) {
      throw new AuthenticationError('Authentication failed. Check your Box access token.');
    }

    if (response.status === 404) {
      throw new NotFoundError('Resource', endpoint);
    }

    if (!response.ok) {
      throw new BoxApiError(`Box API error: ${response.status}`, response.status, 'BOX_ERROR', false, requestId);
    }

    return response.arrayBuffer();
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      const user = await this.getCurrentUser();
      return { connected: true, message: `Connected as ${user.name || user.login}` };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Files
  // ===========================================================================

  async getFile(fileId: string, fields?: string[]): Promise<BoxFile> {
    const params = fields?.length ? `?fields=${fields.join(',')}` : '';
    return this.request<BoxFile>(`/files/${fileId}${params}`);
  }

  async downloadFile(fileId: string): Promise<ArrayBuffer> {
    return this.requestBinary(`/files/${fileId}/content`);
  }

  async uploadFile(folderId: string, filename: string, content: string | ArrayBuffer): Promise<BoxFile> {
    const formData = new FormData();
    const attributes = JSON.stringify({ name: filename, parent: { id: folderId } });
    formData.append('attributes', attributes);

    const blob = typeof content === 'string'
      ? new Blob([content], { type: 'application/octet-stream' })
      : new Blob([content], { type: 'application/octet-stream' });
    formData.append('file', blob, filename);

    const response = await fetch(`${this.uploadUrl}/files/content`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.credentials.accessToken}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      let message = `Upload failed: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || errorJson.error || message;
      } catch {
        // Use default message
      }
      throw new BoxApiError(message, response.status);
    }

    const result = await response.json() as { entries: BoxFile[] };
    return result.entries[0];
  }

  async uploadFileVersion(fileId: string, content: string | ArrayBuffer): Promise<BoxFile> {
    const formData = new FormData();
    const blob = typeof content === 'string'
      ? new Blob([content], { type: 'application/octet-stream' })
      : new Blob([content], { type: 'application/octet-stream' });
    formData.append('file', blob);

    const response = await fetch(`${this.uploadUrl}/files/${fileId}/content`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.credentials.accessToken}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      let message = `Upload failed: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || errorJson.error || message;
      } catch {
        // Use default message
      }
      throw new BoxApiError(message, response.status);
    }

    const result = await response.json() as { entries: BoxFile[] };
    return result.entries[0];
  }

  async updateFile(fileId: string, updates: { name?: string; description?: string; parent?: { id: string }; tags?: string[] }): Promise<BoxFile> {
    return this.request<BoxFile>(`/files/${fileId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async copyFile(fileId: string, parentId: string, name?: string): Promise<BoxFile> {
    const body: Record<string, unknown> = { parent: { id: parentId } };
    if (name) body.name = name;
    return this.request<BoxFile>(`/files/${fileId}/copy`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async deleteFile(fileId: string): Promise<void> {
    await this.request<void>(`/files/${fileId}`, { method: 'DELETE' });
  }

  async getFileVersions(fileId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxFileVersion>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.offset) queryParams.set('offset', String(params.offset));
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxFileVersion[]; total_count: number; offset?: number; limit?: number }>(`/files/${fileId}/versions${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: (response.offset || 0) + response.entries.length < response.total_count,
      nextOffset: response.offset !== undefined ? response.offset + response.entries.length : undefined,
    };
  }

  async promoteFileVersion(fileId: string, versionId: string): Promise<BoxFileVersion> {
    return this.request<BoxFileVersion>(`/files/${fileId}/versions/current`, {
      method: 'POST',
      body: JSON.stringify({ type: 'file_version', id: versionId }),
    });
  }

  async deleteFileVersion(fileId: string, versionId: string): Promise<void> {
    await this.request<void>(`/files/${fileId}/versions/${versionId}`, { method: 'DELETE' });
  }

  async getFileThumbnail(fileId: string, extension: 'png' | 'jpg', minHeight?: number, minWidth?: number): Promise<ArrayBuffer> {
    const params = new URLSearchParams();
    if (minHeight) params.set('min_height', String(minHeight));
    if (minWidth) params.set('min_width', String(minWidth));
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.requestBinary(`/files/${fileId}/thumbnail.${extension}${query}`);
  }

  async getFileComments(fileId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxComment>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.offset) queryParams.set('offset', String(params.offset));
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxComment[]; total_count: number; offset?: number }>(`/files/${fileId}/comments${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: (response.offset || 0) + response.entries.length < response.total_count,
      nextOffset: response.offset !== undefined ? response.offset + response.entries.length : undefined,
    };
  }

  async getFileTasks(fileId: string): Promise<PaginatedResponse<BoxTask>> {
    const response = await this.request<{ entries: BoxTask[]; total_count: number }>(`/files/${fileId}/tasks`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: false,
    };
  }

  async getFileCollaborations(fileId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxCollaboration>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.marker) queryParams.set('marker', params.marker);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxCollaboration[]; next_marker?: string }>(`/files/${fileId}/collaborations${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      hasMore: !!response.next_marker,
      nextMarker: response.next_marker,
    };
  }

  async getTrashedFile(fileId: string): Promise<BoxFile> {
    return this.request<BoxFile>(`/files/${fileId}/trash`);
  }

  async restoreFile(fileId: string, name?: string, parentId?: string): Promise<BoxFile> {
    const body: Record<string, unknown> = {};
    if (name) body.name = name;
    if (parentId) body.parent = { id: parentId };
    return this.request<BoxFile>(`/files/${fileId}`, {
      method: 'POST',
      body: Object.keys(body).length > 0 ? JSON.stringify(body) : undefined,
    });
  }

  async permanentlyDeleteFile(fileId: string): Promise<void> {
    await this.request<void>(`/files/${fileId}/trash`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Folders
  // ===========================================================================

  async getFolder(folderId: string, fields?: string[]): Promise<BoxFolder> {
    const params = fields?.length ? `?fields=${fields.join(',')}` : '';
    return this.request<BoxFolder>(`/folders/${folderId}${params}`);
  }

  async getFolderItems(folderId: string, params?: PaginationParams & { fields?: string[] }): Promise<PaginatedResponse<BoxFile | BoxFolder | BoxWebLink>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.offset) queryParams.set('offset', String(params.offset));
    if (params?.marker) queryParams.set('marker', params.marker);
    if (params?.fields) queryParams.set('fields', params.fields.join(','));
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: (BoxFile | BoxFolder | BoxWebLink)[]; total_count: number; offset?: number; next_marker?: string }>(`/folders/${folderId}/items${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: response.next_marker ? true : (response.offset || 0) + response.entries.length < response.total_count,
      nextMarker: response.next_marker,
      nextOffset: response.offset !== undefined ? response.offset + response.entries.length : undefined,
    };
  }

  async createFolder(parentId: string, name: string): Promise<BoxFolder> {
    return this.request<BoxFolder>('/folders', {
      method: 'POST',
      body: JSON.stringify({ name, parent: { id: parentId } }),
    });
  }

  async updateFolder(folderId: string, updates: { name?: string; description?: string; parent?: { id: string }; sync_state?: string; tags?: string[] }): Promise<BoxFolder> {
    return this.request<BoxFolder>(`/folders/${folderId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async copyFolder(folderId: string, parentId: string, name?: string): Promise<BoxFolder> {
    const body: Record<string, unknown> = { parent: { id: parentId } };
    if (name) body.name = name;
    return this.request<BoxFolder>(`/folders/${folderId}/copy`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async deleteFolder(folderId: string, recursive = false): Promise<void> {
    const params = recursive ? '?recursive=true' : '';
    await this.request<void>(`/folders/${folderId}${params}`, { method: 'DELETE' });
  }

  async getFolderCollaborations(folderId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxCollaboration>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.marker) queryParams.set('marker', params.marker);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxCollaboration[]; total_count?: number; next_marker?: string }>(`/folders/${folderId}/collaborations${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: !!response.next_marker,
      nextMarker: response.next_marker,
    };
  }

  async getTrashedFolder(folderId: string): Promise<BoxFolder> {
    return this.request<BoxFolder>(`/folders/${folderId}/trash`);
  }

  async restoreFolder(folderId: string, name?: string, parentId?: string): Promise<BoxFolder> {
    const body: Record<string, unknown> = {};
    if (name) body.name = name;
    if (parentId) body.parent = { id: parentId };
    return this.request<BoxFolder>(`/folders/${folderId}`, {
      method: 'POST',
      body: Object.keys(body).length > 0 ? JSON.stringify(body) : undefined,
    });
  }

  async permanentlyDeleteFolder(folderId: string): Promise<void> {
    await this.request<void>(`/folders/${folderId}/trash`, { method: 'DELETE' });
  }

  async getTrashedItems(params?: PaginationParams): Promise<PaginatedResponse<BoxFile | BoxFolder | BoxWebLink>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.offset) queryParams.set('offset', String(params.offset));
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: (BoxFile | BoxFolder | BoxWebLink)[]; total_count: number; offset?: number }>(`/folders/trash/items${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: (response.offset || 0) + response.entries.length < response.total_count,
      nextOffset: response.offset !== undefined ? response.offset + response.entries.length : undefined,
    };
  }

  // ===========================================================================
  // Folder Locks
  // ===========================================================================

  async getFolderLocks(folderId: string): Promise<PaginatedResponse<BoxFolderLock>> {
    const response = await this.request<{ entries: BoxFolderLock[] }>(`/folder_locks?folder_id=${folderId}`);
    return {
      items: response.entries,
      count: response.entries.length,
      hasMore: false,
    };
  }

  async createFolderLock(folderId: string): Promise<BoxFolderLock> {
    return this.request<BoxFolderLock>('/folder_locks', {
      method: 'POST',
      body: JSON.stringify({
        folder: { id: folderId, type: 'folder' },
        locked_operations: { move: true, delete: true },
      }),
    });
  }

  async deleteFolderLock(lockId: string): Promise<void> {
    await this.request<void>(`/folder_locks/${lockId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Users
  // ===========================================================================

  async getCurrentUser(fields?: string[]): Promise<BoxUser> {
    const params = fields?.length ? `?fields=${fields.join(',')}` : '';
    return this.request<BoxUser>(`/users/me${params}`);
  }

  async getUser(userId: string, fields?: string[]): Promise<BoxUser> {
    const params = fields?.length ? `?fields=${fields.join(',')}` : '';
    return this.request<BoxUser>(`/users/${userId}${params}`);
  }

  async listUsers(params?: PaginationParams & { filter_term?: string; user_type?: string }): Promise<PaginatedResponse<BoxUser>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.offset) queryParams.set('offset', String(params.offset));
    if (params?.filter_term) queryParams.set('filter_term', params.filter_term);
    if (params?.user_type) queryParams.set('user_type', params.user_type);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxUser[]; total_count: number; offset?: number }>(`/users${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: (response.offset || 0) + response.entries.length < response.total_count,
      nextOffset: response.offset !== undefined ? response.offset + response.entries.length : undefined,
    };
  }

  async createUser(login: string, name: string, options?: { role?: string; language?: string; is_sync_enabled?: boolean; job_title?: string; phone?: string; address?: string; space_amount?: number; tracking_codes?: { type: string; name: string; value: string }[]; can_see_managed_users?: boolean; timezone?: string; is_exempt_from_device_limits?: boolean; is_exempt_from_login_verification?: boolean; is_external_collab_restricted?: boolean; is_platform_access_only?: boolean; external_app_user_id?: string }): Promise<BoxUser> {
    return this.request<BoxUser>('/users', {
      method: 'POST',
      body: JSON.stringify({ login, name, ...options }),
    });
  }

  async updateUser(userId: string, updates: { name?: string; login?: string; role?: string; language?: string; is_sync_enabled?: boolean; job_title?: string; phone?: string; address?: string; space_amount?: number; tracking_codes?: { type: string; name: string; value: string }[]; can_see_managed_users?: boolean; timezone?: string; is_exempt_from_device_limits?: boolean; is_exempt_from_login_verification?: boolean; is_external_collab_restricted?: boolean; notify?: boolean; enterprise?: string; status?: string }): Promise<BoxUser> {
    return this.request<BoxUser>(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteUser(userId: string, notify = true, force = false): Promise<void> {
    const params = new URLSearchParams();
    params.set('notify', String(notify));
    params.set('force', String(force));
    await this.request<void>(`/users/${userId}?${params.toString()}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Groups
  // ===========================================================================

  async listGroups(params?: PaginationParams & { filter_term?: string }): Promise<PaginatedResponse<BoxGroup>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.offset) queryParams.set('offset', String(params.offset));
    if (params?.filter_term) queryParams.set('filter_term', params.filter_term);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxGroup[]; total_count: number; offset?: number }>(`/groups${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: (response.offset || 0) + response.entries.length < response.total_count,
      nextOffset: response.offset !== undefined ? response.offset + response.entries.length : undefined,
    };
  }

  async getGroup(groupId: string, fields?: string[]): Promise<BoxGroup> {
    const params = fields?.length ? `?fields=${fields.join(',')}` : '';
    return this.request<BoxGroup>(`/groups/${groupId}${params}`);
  }

  async createGroup(name: string, options?: { provenance?: string; external_sync_identifier?: string; description?: string; invitability_level?: string; member_viewability_level?: string }): Promise<BoxGroup> {
    return this.request<BoxGroup>('/groups', {
      method: 'POST',
      body: JSON.stringify({ name, ...options }),
    });
  }

  async updateGroup(groupId: string, updates: { name?: string; provenance?: string; external_sync_identifier?: string; description?: string; invitability_level?: string; member_viewability_level?: string }): Promise<BoxGroup> {
    return this.request<BoxGroup>(`/groups/${groupId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteGroup(groupId: string): Promise<void> {
    await this.request<void>(`/groups/${groupId}`, { method: 'DELETE' });
  }

  async getGroupMemberships(groupId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxGroupMembership>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.offset) queryParams.set('offset', String(params.offset));
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxGroupMembership[]; total_count: number; offset?: number }>(`/groups/${groupId}/memberships${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: (response.offset || 0) + response.entries.length < response.total_count,
      nextOffset: response.offset !== undefined ? response.offset + response.entries.length : undefined,
    };
  }

  async getGroupCollaborations(groupId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxCollaboration>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.offset) queryParams.set('offset', String(params.offset));
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxCollaboration[]; total_count: number; offset?: number }>(`/groups/${groupId}/collaborations${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: (response.offset || 0) + response.entries.length < response.total_count,
      nextOffset: response.offset !== undefined ? response.offset + response.entries.length : undefined,
    };
  }

  // ===========================================================================
  // Group Memberships
  // ===========================================================================

  async getGroupMembership(membershipId: string, fields?: string[]): Promise<BoxGroupMembership> {
    const params = fields?.length ? `?fields=${fields.join(',')}` : '';
    return this.request<BoxGroupMembership>(`/group_memberships/${membershipId}${params}`);
  }

  async addUserToGroup(userId: string, groupId: string, role: 'member' | 'admin' = 'member'): Promise<BoxGroupMembership> {
    return this.request<BoxGroupMembership>('/group_memberships', {
      method: 'POST',
      body: JSON.stringify({
        user: { id: userId },
        group: { id: groupId },
        role,
      }),
    });
  }

  async updateGroupMembership(membershipId: string, role: 'member' | 'admin'): Promise<BoxGroupMembership> {
    return this.request<BoxGroupMembership>(`/group_memberships/${membershipId}`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  }

  async removeUserFromGroup(membershipId: string): Promise<void> {
    await this.request<void>(`/group_memberships/${membershipId}`, { method: 'DELETE' });
  }

  async getUserMemberships(userId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxGroupMembership>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.offset) queryParams.set('offset', String(params.offset));
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxGroupMembership[]; total_count: number; offset?: number }>(`/users/${userId}/memberships${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: (response.offset || 0) + response.entries.length < response.total_count,
      nextOffset: response.offset !== undefined ? response.offset + response.entries.length : undefined,
    };
  }

  // ===========================================================================
  // Collaborations
  // ===========================================================================

  async getCollaboration(collaborationId: string, fields?: string[]): Promise<BoxCollaboration> {
    const params = fields?.length ? `?fields=${fields.join(',')}` : '';
    return this.request<BoxCollaboration>(`/collaborations/${collaborationId}${params}`);
  }

  async createCollaboration(itemId: string, itemType: 'file' | 'folder', accessibleBy: { type: 'user' | 'group'; id?: string; login?: string }, role: string, options?: { can_view_path?: boolean; expires_at?: string; is_access_only?: boolean }): Promise<BoxCollaboration> {
    return this.request<BoxCollaboration>('/collaborations', {
      method: 'POST',
      body: JSON.stringify({
        item: { type: itemType, id: itemId },
        accessible_by: accessibleBy,
        role,
        ...options,
      }),
    });
  }

  async updateCollaboration(collaborationId: string, role: string, options?: { can_view_path?: boolean; expires_at?: string; status?: string }): Promise<BoxCollaboration> {
    return this.request<BoxCollaboration>(`/collaborations/${collaborationId}`, {
      method: 'PUT',
      body: JSON.stringify({ role, ...options }),
    });
  }

  async deleteCollaboration(collaborationId: string): Promise<void> {
    await this.request<void>(`/collaborations/${collaborationId}`, { method: 'DELETE' });
  }

  async getPendingCollaborations(params?: PaginationParams): Promise<PaginatedResponse<BoxCollaboration>> {
    const queryParams = new URLSearchParams();
    queryParams.set('status', 'pending');
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.offset) queryParams.set('offset', String(params.offset));

    const response = await this.request<{ entries: BoxCollaboration[]; total_count: number; offset?: number }>(`/collaborations?${queryParams.toString()}`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: (response.offset || 0) + response.entries.length < response.total_count,
      nextOffset: response.offset !== undefined ? response.offset + response.entries.length : undefined,
    };
  }

  // ===========================================================================
  // Comments
  // ===========================================================================

  async getComment(commentId: string, fields?: string[]): Promise<BoxComment> {
    const params = fields?.length ? `?fields=${fields.join(',')}` : '';
    return this.request<BoxComment>(`/comments/${commentId}${params}`);
  }

  async createComment(fileId: string, message: string, taggedMessage?: string): Promise<BoxComment> {
    const body: Record<string, unknown> = {
      item: { type: 'file', id: fileId },
      message,
    };
    if (taggedMessage) body.tagged_message = taggedMessage;
    return this.request<BoxComment>('/comments', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async replyToComment(commentId: string, message: string, taggedMessage?: string): Promise<BoxComment> {
    const body: Record<string, unknown> = {
      item: { type: 'comment', id: commentId },
      message,
    };
    if (taggedMessage) body.tagged_message = taggedMessage;
    return this.request<BoxComment>('/comments', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async updateComment(commentId: string, message: string): Promise<BoxComment> {
    return this.request<BoxComment>(`/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ message }),
    });
  }

  async deleteComment(commentId: string): Promise<void> {
    await this.request<void>(`/comments/${commentId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Tasks
  // ===========================================================================

  async getTask(taskId: string): Promise<BoxTask> {
    return this.request<BoxTask>(`/tasks/${taskId}`);
  }

  async createTask(fileId: string, options?: { action?: 'review' | 'complete'; message?: string; due_at?: string; completion_rule?: 'all_assignees' | 'any_assignee' }): Promise<BoxTask> {
    return this.request<BoxTask>('/tasks', {
      method: 'POST',
      body: JSON.stringify({
        item: { type: 'file', id: fileId },
        action: options?.action || 'review',
        ...options,
      }),
    });
  }

  async updateTask(taskId: string, updates: { action?: 'review' | 'complete'; message?: string; due_at?: string; completion_rule?: 'all_assignees' | 'any_assignee' }): Promise<BoxTask> {
    return this.request<BoxTask>(`/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteTask(taskId: string): Promise<void> {
    await this.request<void>(`/tasks/${taskId}`, { method: 'DELETE' });
  }

  async getTaskAssignments(taskId: string): Promise<PaginatedResponse<BoxTaskAssignment>> {
    const response = await this.request<{ entries: BoxTaskAssignment[]; total_count: number }>(`/tasks/${taskId}/assignments`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: false,
    };
  }

  // ===========================================================================
  // Task Assignments
  // ===========================================================================

  async getTaskAssignment(assignmentId: string): Promise<BoxTaskAssignment> {
    return this.request<BoxTaskAssignment>(`/task_assignments/${assignmentId}`);
  }

  async createTaskAssignment(taskId: string, userId: string): Promise<BoxTaskAssignment> {
    return this.request<BoxTaskAssignment>('/task_assignments', {
      method: 'POST',
      body: JSON.stringify({
        task: { type: 'task', id: taskId },
        assign_to: { id: userId },
      }),
    });
  }

  async updateTaskAssignment(assignmentId: string, updates: { message?: string; resolution_state?: 'completed' | 'incomplete' | 'approved' | 'rejected' }): Promise<BoxTaskAssignment> {
    return this.request<BoxTaskAssignment>(`/task_assignments/${assignmentId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteTaskAssignment(assignmentId: string): Promise<void> {
    await this.request<void>(`/task_assignments/${assignmentId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Web Links
  // ===========================================================================

  async getWebLink(webLinkId: string): Promise<BoxWebLink> {
    return this.request<BoxWebLink>(`/web_links/${webLinkId}`);
  }

  async createWebLink(folderId: string, url: string, options?: { name?: string; description?: string }): Promise<BoxWebLink> {
    return this.request<BoxWebLink>('/web_links', {
      method: 'POST',
      body: JSON.stringify({
        parent: { id: folderId },
        url,
        ...options,
      }),
    });
  }

  async updateWebLink(webLinkId: string, updates: { url?: string; name?: string; description?: string; parent?: { id: string } }): Promise<BoxWebLink> {
    return this.request<BoxWebLink>(`/web_links/${webLinkId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteWebLink(webLinkId: string): Promise<void> {
    await this.request<void>(`/web_links/${webLinkId}`, { method: 'DELETE' });
  }

  async getTrashedWebLink(webLinkId: string): Promise<BoxWebLink> {
    return this.request<BoxWebLink>(`/web_links/${webLinkId}/trash`);
  }

  async restoreWebLink(webLinkId: string, name?: string, parentId?: string): Promise<BoxWebLink> {
    const body: Record<string, unknown> = {};
    if (name) body.name = name;
    if (parentId) body.parent = { id: parentId };
    return this.request<BoxWebLink>(`/web_links/${webLinkId}`, {
      method: 'POST',
      body: Object.keys(body).length > 0 ? JSON.stringify(body) : undefined,
    });
  }

  async permanentlyDeleteWebLink(webLinkId: string): Promise<void> {
    await this.request<void>(`/web_links/${webLinkId}/trash`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Shared Links
  // ===========================================================================

  async getSharedItem(sharedLink: string, password?: string): Promise<BoxFile | BoxFolder | BoxWebLink> {
    const headers: Record<string, string> = {
      'BoxApi': `shared_link=${sharedLink}${password ? `&shared_link_password=${password}` : ''}`,
    };
    return this.request<BoxFile | BoxFolder | BoxWebLink>('/shared_items', { headers });
  }

  async createFileSharedLink(fileId: string, options?: { access?: 'open' | 'company' | 'collaborators'; password?: string; unshared_at?: string; permissions?: { can_download?: boolean; can_preview?: boolean; can_edit?: boolean } }): Promise<BoxFile> {
    return this.request<BoxFile>(`/files/${fileId}?fields=shared_link`, {
      method: 'PUT',
      body: JSON.stringify({ shared_link: options || {} }),
    });
  }

  async createFolderSharedLink(folderId: string, options?: { access?: 'open' | 'company' | 'collaborators'; password?: string; unshared_at?: string; permissions?: { can_download?: boolean; can_preview?: boolean; can_edit?: boolean } }): Promise<BoxFolder> {
    return this.request<BoxFolder>(`/folders/${folderId}?fields=shared_link`, {
      method: 'PUT',
      body: JSON.stringify({ shared_link: options || {} }),
    });
  }

  async removeFileSharedLink(fileId: string): Promise<BoxFile> {
    return this.request<BoxFile>(`/files/${fileId}`, {
      method: 'PUT',
      body: JSON.stringify({ shared_link: null }),
    });
  }

  async removeFolderSharedLink(folderId: string): Promise<BoxFolder> {
    return this.request<BoxFolder>(`/folders/${folderId}`, {
      method: 'PUT',
      body: JSON.stringify({ shared_link: null }),
    });
  }

  // ===========================================================================
  // Search
  // ===========================================================================

  async search(query: string, options?: { type?: string; ancestor_folder_ids?: string[]; file_extensions?: string[]; content_types?: string[]; created_at_range?: string[]; updated_at_range?: string[]; size_range?: number[]; owner_user_ids?: string[]; trash_content?: 'non_trashed_only' | 'trashed_only' | 'all_items'; limit?: number; offset?: number; fields?: string[]; sort?: string; direction?: 'ASC' | 'DESC' }): Promise<BoxSearchResult> {
    const params = new URLSearchParams();
    params.set('query', query);
    if (options?.type) params.set('type', options.type);
    if (options?.ancestor_folder_ids) params.set('ancestor_folder_ids', options.ancestor_folder_ids.join(','));
    if (options?.file_extensions) params.set('file_extensions', options.file_extensions.join(','));
    if (options?.content_types) params.set('content_types', options.content_types.join(','));
    if (options?.created_at_range) params.set('created_at_range', options.created_at_range.join(','));
    if (options?.updated_at_range) params.set('updated_at_range', options.updated_at_range.join(','));
    if (options?.size_range) params.set('size_range', options.size_range.join(','));
    if (options?.owner_user_ids) params.set('owner_user_ids', options.owner_user_ids.join(','));
    if (options?.trash_content) params.set('trash_content', options.trash_content);
    if (options?.limit) params.set('limit', String(options.limit));
    if (options?.offset) params.set('offset', String(options.offset));
    if (options?.fields) params.set('fields', options.fields.join(','));
    if (options?.sort) params.set('sort', options.sort);
    if (options?.direction) params.set('direction', options.direction);

    return this.request<BoxSearchResult>(`/search?${params.toString()}`);
  }

  // ===========================================================================
  // Metadata Templates
  // ===========================================================================

  async listEnterpriseMetadataTemplates(params?: PaginationParams): Promise<PaginatedResponse<BoxMetadataTemplate>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.marker) queryParams.set('marker', params.marker);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxMetadataTemplate[]; next_marker?: string }>(`/metadata_templates/enterprise${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      hasMore: !!response.next_marker,
      nextMarker: response.next_marker,
    };
  }

  async listGlobalMetadataTemplates(params?: PaginationParams): Promise<PaginatedResponse<BoxMetadataTemplate>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.marker) queryParams.set('marker', params.marker);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxMetadataTemplate[]; next_marker?: string }>(`/metadata_templates/global${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      hasMore: !!response.next_marker,
      nextMarker: response.next_marker,
    };
  }

  async getMetadataTemplate(scope: string, templateKey: string): Promise<BoxMetadataTemplate> {
    return this.request<BoxMetadataTemplate>(`/metadata_templates/${scope}/${templateKey}/schema`);
  }

  async getMetadataTemplateById(templateId: string): Promise<BoxMetadataTemplate> {
    return this.request<BoxMetadataTemplate>(`/metadata_templates/${templateId}`);
  }

  async createMetadataTemplate(scope: string, templateKey: string, displayName: string, fields?: { type: string; key: string; displayName?: string; description?: string; hidden?: boolean; options?: { key: string }[] }[], options?: { hidden?: boolean; copyInstanceOnItemCopy?: boolean }): Promise<BoxMetadataTemplate> {
    return this.request<BoxMetadataTemplate>('/metadata_templates/schema', {
      method: 'POST',
      body: JSON.stringify({
        scope,
        templateKey,
        displayName,
        fields,
        ...options,
      }),
    });
  }

  async updateMetadataTemplate(scope: string, templateKey: string, operations: { op: 'addEnumOption' | 'addField' | 'editEnumOption' | 'editField' | 'editTemplate' | 'removeEnumOption' | 'removeField' | 'reorderEnumOptions' | 'reorderFields'; fieldKey?: string; data?: Record<string, unknown>; fieldKeys?: string[]; enumOptionKey?: string; enumOptionKeys?: string[]; multiSelectOptionKey?: string; multiSelectOptionKeys?: string[] }[]): Promise<BoxMetadataTemplate> {
    return this.request<BoxMetadataTemplate>(`/metadata_templates/${scope}/${templateKey}/schema`, {
      method: 'PUT',
      body: JSON.stringify(operations),
    });
  }

  async deleteMetadataTemplate(scope: string, templateKey: string): Promise<void> {
    await this.request<void>(`/metadata_templates/${scope}/${templateKey}/schema`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Metadata Instances
  // ===========================================================================

  async listFileMetadata(fileId: string): Promise<BoxMetadataInstance[]> {
    const response = await this.request<{ entries: BoxMetadataInstance[] }>(`/files/${fileId}/metadata`);
    return response.entries;
  }

  async getFileMetadata(fileId: string, scope: string, templateKey: string): Promise<BoxMetadataInstance> {
    return this.request<BoxMetadataInstance>(`/files/${fileId}/metadata/${scope}/${templateKey}`);
  }

  async createFileMetadata(fileId: string, scope: string, templateKey: string, metadata: Record<string, unknown>): Promise<BoxMetadataInstance> {
    return this.request<BoxMetadataInstance>(`/files/${fileId}/metadata/${scope}/${templateKey}`, {
      method: 'POST',
      body: JSON.stringify(metadata),
    });
  }

  async updateFileMetadata(fileId: string, scope: string, templateKey: string, operations: { op: 'add' | 'replace' | 'remove' | 'test' | 'move' | 'copy'; path: string; value?: unknown; from?: string }[]): Promise<BoxMetadataInstance> {
    return this.request<BoxMetadataInstance>(`/files/${fileId}/metadata/${scope}/${templateKey}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json-patch+json' },
      body: JSON.stringify(operations),
    });
  }

  async deleteFileMetadata(fileId: string, scope: string, templateKey: string): Promise<void> {
    await this.request<void>(`/files/${fileId}/metadata/${scope}/${templateKey}`, { method: 'DELETE' });
  }

  async listFolderMetadata(folderId: string): Promise<BoxMetadataInstance[]> {
    const response = await this.request<{ entries: BoxMetadataInstance[] }>(`/folders/${folderId}/metadata`);
    return response.entries;
  }

  async getFolderMetadata(folderId: string, scope: string, templateKey: string): Promise<BoxMetadataInstance> {
    return this.request<BoxMetadataInstance>(`/folders/${folderId}/metadata/${scope}/${templateKey}`);
  }

  async createFolderMetadata(folderId: string, scope: string, templateKey: string, metadata: Record<string, unknown>): Promise<BoxMetadataInstance> {
    return this.request<BoxMetadataInstance>(`/folders/${folderId}/metadata/${scope}/${templateKey}`, {
      method: 'POST',
      body: JSON.stringify(metadata),
    });
  }

  async updateFolderMetadata(folderId: string, scope: string, templateKey: string, operations: { op: 'add' | 'replace' | 'remove' | 'test' | 'move' | 'copy'; path: string; value?: unknown; from?: string }[]): Promise<BoxMetadataInstance> {
    return this.request<BoxMetadataInstance>(`/folders/${folderId}/metadata/${scope}/${templateKey}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json-patch+json' },
      body: JSON.stringify(operations),
    });
  }

  async deleteFolderMetadata(folderId: string, scope: string, templateKey: string): Promise<void> {
    await this.request<void>(`/folders/${folderId}/metadata/${scope}/${templateKey}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Collections
  // ===========================================================================

  async listCollections(): Promise<BoxCollection[]> {
    const response = await this.request<{ entries: BoxCollection[] }>('/collections');
    return response.entries;
  }

  async getCollectionItems(collectionId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxFile | BoxFolder | BoxWebLink>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.offset) queryParams.set('offset', String(params.offset));
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: (BoxFile | BoxFolder | BoxWebLink)[]; total_count: number; offset?: number }>(`/collections/${collectionId}/items${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      total: response.total_count,
      hasMore: (response.offset || 0) + response.entries.length < response.total_count,
      nextOffset: response.offset !== undefined ? response.offset + response.entries.length : undefined,
    };
  }

  async addFileToCollection(fileId: string, collectionId: string): Promise<BoxFile> {
    const file = await this.getFile(fileId, ['collections']);
    const collections = file.metadata?.collections ? [...Object.values(file.metadata.collections)] : [];
    collections.push({ id: collectionId });
    return this.request<BoxFile>(`/files/${fileId}`, {
      method: 'PUT',
      body: JSON.stringify({ collections }),
    });
  }

  async removeFileFromCollection(fileId: string, collectionId: string): Promise<BoxFile> {
    const file = await this.getFile(fileId, ['collections']);
    const collections = file.metadata?.collections
      ? Object.values(file.metadata.collections).filter((c: unknown) => (c as { id: string }).id !== collectionId)
      : [];
    return this.request<BoxFile>(`/files/${fileId}`, {
      method: 'PUT',
      body: JSON.stringify({ collections }),
    });
  }

  async addFolderToCollection(folderId: string, collectionId: string): Promise<BoxFolder> {
    const folder = await this.getFolder(folderId);
    const collections = folder.metadata?.collections ? [...Object.values(folder.metadata.collections)] : [];
    collections.push({ id: collectionId });
    return this.request<BoxFolder>(`/folders/${folderId}`, {
      method: 'PUT',
      body: JSON.stringify({ collections }),
    });
  }

  async removeFolderFromCollection(folderId: string, collectionId: string): Promise<BoxFolder> {
    const folder = await this.getFolder(folderId);
    const collections = folder.metadata?.collections
      ? Object.values(folder.metadata.collections).filter((c: unknown) => (c as { id: string }).id !== collectionId)
      : [];
    return this.request<BoxFolder>(`/folders/${folderId}`, {
      method: 'PUT',
      body: JSON.stringify({ collections }),
    });
  }

  // ===========================================================================
  // Webhooks
  // ===========================================================================

  async listWebhooks(params?: PaginationParams): Promise<PaginatedResponse<BoxWebhook>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.marker) queryParams.set('marker', params.marker);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxWebhook[]; next_marker?: string }>(`/webhooks${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      hasMore: !!response.next_marker,
      nextMarker: response.next_marker,
    };
  }

  async getWebhook(webhookId: string): Promise<BoxWebhook> {
    return this.request<BoxWebhook>(`/webhooks/${webhookId}`);
  }

  async createWebhook(targetId: string, targetType: 'file' | 'folder', address: string, triggers: string[]): Promise<BoxWebhook> {
    return this.request<BoxWebhook>('/webhooks', {
      method: 'POST',
      body: JSON.stringify({
        target: { type: targetType, id: targetId },
        address,
        triggers,
      }),
    });
  }

  async updateWebhook(webhookId: string, updates: { address?: string; triggers?: string[] }): Promise<BoxWebhook> {
    return this.request<BoxWebhook>(`/webhooks/${webhookId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteWebhook(webhookId: string): Promise<void> {
    await this.request<void>(`/webhooks/${webhookId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Events
  // ===========================================================================

  async getEvents(options?: { stream_type?: 'all' | 'changes' | 'sync' | 'admin_logs' | 'admin_logs_streaming'; stream_position?: string; limit?: number; event_type?: string[]; created_after?: string; created_before?: string }): Promise<{ chunk_size: number; next_stream_position: string; entries: BoxEvent[] }> {
    const params = new URLSearchParams();
    if (options?.stream_type) params.set('stream_type', options.stream_type);
    if (options?.stream_position) params.set('stream_position', options.stream_position);
    if (options?.limit) params.set('limit', String(options.limit));
    if (options?.event_type) params.set('event_type', options.event_type.join(','));
    if (options?.created_after) params.set('created_after', options.created_after);
    if (options?.created_before) params.set('created_before', options.created_before);
    const query = params.toString() ? `?${params.toString()}` : '';

    return this.request<{ chunk_size: number; next_stream_position: string; entries: BoxEvent[] }>(`/events${query}`);
  }

  // ===========================================================================
  // Recent Items
  // ===========================================================================

  async getRecentItems(params?: PaginationParams & { fields?: string[] }): Promise<PaginatedResponse<BoxRecentItem>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.marker) queryParams.set('marker', params.marker);
    if (params?.fields) queryParams.set('fields', params.fields.join(','));
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxRecentItem[]; next_marker?: string }>(`/recent_items${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      hasMore: !!response.next_marker,
      nextMarker: response.next_marker,
    };
  }

  // ===========================================================================
  // File Requests
  // ===========================================================================

  async getFileRequest(fileRequestId: string): Promise<BoxFileRequest> {
    return this.request<BoxFileRequest>(`/file_requests/${fileRequestId}`);
  }

  async copyFileRequest(fileRequestId: string, folderId: string): Promise<BoxFileRequest> {
    return this.request<BoxFileRequest>(`/file_requests/${fileRequestId}/copy`, {
      method: 'POST',
      body: JSON.stringify({ folder: { id: folderId, type: 'folder' } }),
    });
  }

  async updateFileRequest(fileRequestId: string, updates: { title?: string; description?: string; status?: 'active' | 'inactive'; is_email_required?: boolean; is_description_required?: boolean; expires_at?: string }): Promise<BoxFileRequest> {
    return this.request<BoxFileRequest>(`/file_requests/${fileRequestId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteFileRequest(fileRequestId: string): Promise<void> {
    await this.request<void>(`/file_requests/${fileRequestId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Legal Holds
  // ===========================================================================

  async listLegalHoldPolicies(params?: PaginationParams & { policy_name?: string }): Promise<PaginatedResponse<BoxLegalHoldPolicy>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.marker) queryParams.set('marker', params.marker);
    if (params?.policy_name) queryParams.set('policy_name', params.policy_name);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxLegalHoldPolicy[]; next_marker?: string }>(`/legal_hold_policies${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      hasMore: !!response.next_marker,
      nextMarker: response.next_marker,
    };
  }

  async getLegalHoldPolicy(policyId: string): Promise<BoxLegalHoldPolicy> {
    return this.request<BoxLegalHoldPolicy>(`/legal_hold_policies/${policyId}`);
  }

  async createLegalHoldPolicy(policyName: string, options?: { description?: string; filter_started_at?: string; filter_ended_at?: string; is_ongoing?: boolean }): Promise<BoxLegalHoldPolicy> {
    return this.request<BoxLegalHoldPolicy>('/legal_hold_policies', {
      method: 'POST',
      body: JSON.stringify({ policy_name: policyName, ...options }),
    });
  }

  async updateLegalHoldPolicy(policyId: string, updates: { policy_name?: string; description?: string; release_notes?: string }): Promise<BoxLegalHoldPolicy> {
    return this.request<BoxLegalHoldPolicy>(`/legal_hold_policies/${policyId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteLegalHoldPolicy(policyId: string): Promise<void> {
    await this.request<void>(`/legal_hold_policies/${policyId}`, { method: 'DELETE' });
  }

  async listLegalHoldPolicyAssignments(policyId: string, params?: PaginationParams): Promise<PaginatedResponse<BoxLegalHoldPolicyAssignment>> {
    const queryParams = new URLSearchParams();
    queryParams.set('policy_id', policyId);
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.marker) queryParams.set('marker', params.marker);

    const response = await this.request<{ entries: BoxLegalHoldPolicyAssignment[]; next_marker?: string }>(`/legal_hold_policy_assignments?${queryParams.toString()}`);
    return {
      items: response.entries,
      count: response.entries.length,
      hasMore: !!response.next_marker,
      nextMarker: response.next_marker,
    };
  }

  async assignLegalHoldPolicy(policyId: string, assignToId: string, assignToType: 'file' | 'file_version' | 'folder' | 'user'): Promise<BoxLegalHoldPolicyAssignment> {
    return this.request<BoxLegalHoldPolicyAssignment>('/legal_hold_policy_assignments', {
      method: 'POST',
      body: JSON.stringify({
        policy_id: policyId,
        assign_to: { type: assignToType, id: assignToId },
      }),
    });
  }

  async getLegalHoldPolicyAssignment(assignmentId: string): Promise<BoxLegalHoldPolicyAssignment> {
    return this.request<BoxLegalHoldPolicyAssignment>(`/legal_hold_policy_assignments/${assignmentId}`);
  }

  async deleteLegalHoldPolicyAssignment(assignmentId: string): Promise<void> {
    await this.request<void>(`/legal_hold_policy_assignments/${assignmentId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Retention Policies
  // ===========================================================================

  async listRetentionPolicies(params?: PaginationParams & { policy_name?: string; policy_type?: string; created_by_user_id?: string }): Promise<PaginatedResponse<BoxRetentionPolicy>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.marker) queryParams.set('marker', params.marker);
    if (params?.policy_name) queryParams.set('policy_name', params.policy_name);
    if (params?.policy_type) queryParams.set('policy_type', params.policy_type);
    if (params?.created_by_user_id) queryParams.set('created_by_user_id', params.created_by_user_id);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxRetentionPolicy[]; next_marker?: string }>(`/retention_policies${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      hasMore: !!response.next_marker,
      nextMarker: response.next_marker,
    };
  }

  async getRetentionPolicy(policyId: string, fields?: string[]): Promise<BoxRetentionPolicy> {
    const params = fields?.length ? `?fields=${fields.join(',')}` : '';
    return this.request<BoxRetentionPolicy>(`/retention_policies/${policyId}${params}`);
  }

  async createRetentionPolicy(policyName: string, policyType: 'finite' | 'indefinite', dispositionAction: 'permanently_delete' | 'remove_retention', options?: { retention_length?: string; retention_type?: 'modifiable' | 'non_modifiable'; description?: string; can_owner_extend_retention?: boolean; are_owners_notified?: boolean; custom_notification_recipients?: { type: 'user'; id: string }[] }): Promise<BoxRetentionPolicy> {
    return this.request<BoxRetentionPolicy>('/retention_policies', {
      method: 'POST',
      body: JSON.stringify({
        policy_name: policyName,
        policy_type: policyType,
        disposition_action: dispositionAction,
        ...options,
      }),
    });
  }

  async updateRetentionPolicy(policyId: string, updates: { policy_name?: string; description?: string; disposition_action?: string; retention_type?: string; retention_length?: string; status?: string }): Promise<BoxRetentionPolicy> {
    return this.request<BoxRetentionPolicy>(`/retention_policies/${policyId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteRetentionPolicy(policyId: string): Promise<void> {
    await this.request<void>(`/retention_policies/${policyId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Sign Requests
  // ===========================================================================

  async listSignRequests(params?: PaginationParams): Promise<PaginatedResponse<BoxSignRequest>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.marker) queryParams.set('marker', params.marker);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxSignRequest[]; next_marker?: string }>(`/sign_requests${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      hasMore: !!response.next_marker,
      nextMarker: response.next_marker,
    };
  }

  async getSignRequest(signRequestId: string): Promise<BoxSignRequest> {
    return this.request<BoxSignRequest>(`/sign_requests/${signRequestId}`);
  }

  async createSignRequest(sourceFiles: { id: string; type?: 'file' }[], signers: { email: string; role?: 'signer' | 'approver' | 'final_copy_reader'; is_in_person?: boolean; order?: number; redirect_url?: string; declined_redirect_url?: string; login_required?: boolean; password?: string; signer_group_id?: string }[], parentFolderId: string, options?: { is_document_preparation_needed?: boolean; redirect_url?: string; declined_redirect_url?: string; are_text_signatures_enabled?: boolean; email_subject?: string; email_message?: string; are_reminders_enabled?: boolean; name?: string; prefill_tags?: { document_tag_id?: string; text_value?: string; checkbox_value?: boolean; date_value?: string }[]; days_valid?: number; external_id?: string; is_phone_verification_required_to_view?: boolean; template_id?: string }): Promise<BoxSignRequest> {
    return this.request<BoxSignRequest>('/sign_requests', {
      method: 'POST',
      body: JSON.stringify({
        source_files: sourceFiles.map(f => ({ type: 'file', id: f.id })),
        signers,
        parent_folder: { type: 'folder', id: parentFolderId },
        ...options,
      }),
    });
  }

  async cancelSignRequest(signRequestId: string): Promise<BoxSignRequest> {
    return this.request<BoxSignRequest>(`/sign_requests/${signRequestId}/cancel`, {
      method: 'POST',
    });
  }

  async resendSignRequest(signRequestId: string): Promise<void> {
    await this.request<void>(`/sign_requests/${signRequestId}/resend`, {
      method: 'POST',
    });
  }

  // ===========================================================================
  // Sign Templates
  // ===========================================================================

  async listSignTemplates(params?: PaginationParams): Promise<PaginatedResponse<BoxSignTemplate>> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.set('limit', String(params.limit));
    if (params?.marker) queryParams.set('marker', params.marker);
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';

    const response = await this.request<{ entries: BoxSignTemplate[]; next_marker?: string }>(`/sign_templates${query}`);
    return {
      items: response.entries,
      count: response.entries.length,
      hasMore: !!response.next_marker,
      nextMarker: response.next_marker,
    };
  }

  async getSignTemplate(templateId: string): Promise<BoxSignTemplate> {
    return this.request<BoxSignTemplate>(`/sign_templates/${templateId}`);
  }

  // ===========================================================================
  // Zip Downloads
  // ===========================================================================

  async createZipDownload(items: { type: 'file' | 'folder'; id: string }[], downloadFileName?: string): Promise<{ download_url: string; status_url: string; expires_at: string; name_conflicts: { id: string; type: string; original_name: string; download_name: string }[] }> {
    const body: Record<string, unknown> = { items };
    if (downloadFileName) body.download_file_name = downloadFileName;
    return this.request<{ download_url: string; status_url: string; expires_at: string; name_conflicts: { id: string; type: string; original_name: string; download_name: string }[] }>('/zip_downloads', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a Box client instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides its own credentials via headers,
 * allowing a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createBoxClient(credentials: TenantCredentials): BoxClient {
  return new BoxClientImpl(credentials);
}
