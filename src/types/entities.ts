/**
 * Box Entity Types
 *
 * Standard data structures for Box API entities.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Number of items to return */
  limit?: number;
  /** Offset for offset-based pagination */
  offset?: number;
  /** Marker for marker-based pagination */
  marker?: string;
}

export interface PaginatedResponse<T> {
  /** Array of items */
  items: T[];
  /** Number of items in this response */
  count: number;
  /** Total count (if available) */
  total?: number;
  /** Whether more items are available */
  hasMore: boolean;
  /** Next marker for pagination */
  nextMarker?: string;
  /** Offset for next page */
  nextOffset?: number;
}

// =============================================================================
// File
// =============================================================================

export interface BoxFile {
  id: string;
  type: 'file';
  name: string;
  description?: string;
  size?: number;
  sha1?: string;
  etag?: string;
  sequence_id?: string;
  file_version?: BoxFileVersion;
  parent?: BoxFolderMini;
  path_collection?: PathCollection;
  created_at?: string;
  modified_at?: string;
  trashed_at?: string;
  purged_at?: string;
  content_created_at?: string;
  content_modified_at?: string;
  created_by?: BoxUserMini;
  modified_by?: BoxUserMini;
  owned_by?: BoxUserMini;
  shared_link?: BoxSharedLink;
  item_status?: 'active' | 'trashed' | 'deleted';
  version_number?: string;
  comment_count?: number;
  permissions?: BoxPermissions;
  tags?: string[];
  lock?: BoxLock;
  extension?: string;
  is_package?: boolean;
  expiring_embed_link?: ExpiringEmbedLink;
  watermark_info?: WatermarkInfo;
  is_accessible_via_shared_link?: boolean;
  allowed_invitee_roles?: string[];
  is_externally_owned?: boolean;
  has_collaborations?: boolean;
  metadata?: Record<string, Record<string, unknown>>;
  representations?: BoxRepresentations;
  classification?: BoxClassification;
  uploader_display_name?: string;
}

export interface BoxFileVersion {
  id: string;
  type: 'file_version';
  sha1?: string;
  name?: string;
  size?: number;
  created_at?: string;
  modified_at?: string;
  modified_by?: BoxUserMini;
  trashed_at?: string;
  trashed_by?: BoxUserMini;
  restored_at?: string;
  restored_by?: BoxUserMini;
  purged_at?: string;
  uploader_display_name?: string;
  version_number?: string;
}

export interface BoxRepresentations {
  entries?: BoxRepresentation[];
}

export interface BoxRepresentation {
  representation?: string;
  properties?: Record<string, string>;
  info?: { url?: string };
  content?: { url_template?: string };
  status?: { state?: string };
}

// =============================================================================
// Folder
// =============================================================================

export interface BoxFolder {
  id: string;
  type: 'folder';
  name: string;
  description?: string;
  size?: number;
  etag?: string;
  sequence_id?: string;
  parent?: BoxFolderMini;
  path_collection?: PathCollection;
  created_at?: string;
  modified_at?: string;
  trashed_at?: string;
  purged_at?: string;
  content_created_at?: string;
  content_modified_at?: string;
  created_by?: BoxUserMini;
  modified_by?: BoxUserMini;
  owned_by?: BoxUserMini;
  shared_link?: BoxSharedLink;
  folder_upload_email?: FolderUploadEmail;
  item_status?: 'active' | 'trashed' | 'deleted';
  item_collection?: BoxItemCollection;
  sync_state?: 'synced' | 'not_synced' | 'partially_synced';
  has_collaborations?: boolean;
  permissions?: BoxPermissions;
  tags?: string[];
  can_non_owners_invite?: boolean;
  is_externally_owned?: boolean;
  is_collaboration_restricted_to_enterprise?: boolean;
  allowed_shared_link_access_levels?: string[];
  allowed_invitee_roles?: string[];
  watermark_info?: WatermarkInfo;
  is_accessible_via_shared_link?: boolean;
  can_non_owners_view_collaborators?: boolean;
  classification?: BoxClassification;
  metadata?: Record<string, Record<string, unknown>>;
}

export interface BoxFolderMini {
  id: string;
  type: 'folder';
  name?: string;
  etag?: string;
  sequence_id?: string;
}

export interface PathCollection {
  total_count: number;
  entries: BoxFolderMini[];
}

export interface FolderUploadEmail {
  access?: 'open' | 'collaborators';
  email?: string;
}

export interface BoxItemCollection {
  total_count: number;
  entries: (BoxFileMini | BoxFolderMini | BoxWebLinkMini)[];
  offset?: number;
  limit?: number;
  order?: BoxSortOrder[];
}

export interface BoxSortOrder {
  by?: string;
  direction?: 'ASC' | 'DESC';
}

export interface BoxFileMini {
  id: string;
  type: 'file';
  name?: string;
  etag?: string;
  sequence_id?: string;
  sha1?: string;
  file_version?: { id: string; type: 'file_version'; sha1?: string };
}

// =============================================================================
// User
// =============================================================================

export interface BoxUser {
  id: string;
  type: 'user';
  name?: string;
  login?: string;
  created_at?: string;
  modified_at?: string;
  language?: string;
  timezone?: string;
  space_amount?: number;
  space_used?: number;
  max_upload_size?: number;
  status?: 'active' | 'inactive' | 'cannot_delete_edit' | 'cannot_delete_edit_upload';
  job_title?: string;
  phone?: string;
  address?: string;
  avatar_url?: string;
  notification_email?: { email?: string; is_confirmed?: boolean };
  role?: 'admin' | 'coadmin' | 'user';
  tracking_codes?: TrackingCode[];
  can_see_managed_users?: boolean;
  is_sync_enabled?: boolean;
  is_external_collab_restricted?: boolean;
  is_exempt_from_device_limits?: boolean;
  is_exempt_from_login_verification?: boolean;
  enterprise?: BoxEnterpriseMini;
  my_tags?: string[];
  hostname?: string;
  is_platform_access_only?: boolean;
  external_app_user_id?: string;
}

export interface BoxUserMini {
  id: string;
  type: 'user';
  name?: string;
  login?: string;
}

export interface TrackingCode {
  type?: 'tracking_code';
  name?: string;
  value?: string;
}

export interface BoxEnterpriseMini {
  id?: string;
  type?: 'enterprise';
  name?: string;
}

// =============================================================================
// Group
// =============================================================================

export interface BoxGroup {
  id: string;
  type: 'group';
  name?: string;
  group_type?: 'managed_group' | 'all_users_group';
  created_at?: string;
  modified_at?: string;
  description?: string;
  provenance?: string;
  external_sync_identifier?: string;
  invitability_level?: 'admins_only' | 'admins_and_members' | 'all_managed_users';
  member_viewability_level?: 'admins_only' | 'admins_and_members' | 'all_managed_users';
  permissions?: { can_invite_as_collaborator?: boolean };
}

export interface BoxGroupMini {
  id: string;
  type: 'group';
  name?: string;
  group_type?: 'managed_group' | 'all_users_group';
}

export interface BoxGroupMembership {
  id: string;
  type: 'group_membership';
  user?: BoxUserMini;
  group?: BoxGroupMini;
  role?: 'member' | 'admin';
  created_at?: string;
  modified_at?: string;
  configurable_permissions?: Record<string, boolean>;
}

// =============================================================================
// Collaboration
// =============================================================================

export interface BoxCollaboration {
  id: string;
  type: 'collaboration';
  item?: BoxFileMini | BoxFolderMini;
  accessible_by?: BoxUserMini | BoxGroupMini;
  invite_email?: string;
  role?:
    | 'editor'
    | 'viewer'
    | 'previewer'
    | 'uploader'
    | 'previewer uploader'
    | 'viewer uploader'
    | 'co-owner'
    | 'owner';
  expires_at?: string;
  is_access_only?: boolean;
  status?: 'accepted' | 'pending' | 'rejected';
  acknowledged_at?: string;
  created_at?: string;
  modified_at?: string;
  created_by?: BoxUserMini;
  acceptance_requirements_status?: AcceptanceRequirementsStatus;
}

export interface AcceptanceRequirementsStatus {
  terms_of_service_requirement?: {
    is_accepted?: boolean;
    terms_of_service?: { id?: string; type?: 'terms_of_service' };
  };
  strong_password_requirement?: { enterprise_has_strong_password_required_for_external_users?: boolean; user_has_strong_password?: boolean };
  two_factor_authentication_requirement?: { enterprise_has_two_factor_auth_enabled?: boolean; user_has_two_factor_authentication_enabled?: boolean };
}

// =============================================================================
// Comment
// =============================================================================

export interface BoxComment {
  id: string;
  type: 'comment';
  is_reply_comment?: boolean;
  message?: string;
  tagged_message?: string;
  created_by?: BoxUserMini;
  created_at?: string;
  modified_at?: string;
  item?: BoxFileMini;
}

// =============================================================================
// Task
// =============================================================================

export interface BoxTask {
  id: string;
  type: 'task';
  item?: BoxFileMini;
  due_at?: string;
  action?: 'review' | 'complete';
  message?: string;
  task_assignment_collection?: { total_count?: number; entries?: BoxTaskAssignment[] };
  is_completed?: boolean;
  created_by?: BoxUserMini;
  created_at?: string;
  completion_rule?: 'all_assignees' | 'any_assignee';
}

export interface BoxTaskAssignment {
  id: string;
  type: 'task_assignment';
  item?: BoxFileMini;
  assigned_to?: BoxUserMini;
  message?: string;
  completed_at?: string;
  assigned_at?: string;
  reminded_at?: string;
  resolution_state?: 'completed' | 'incomplete' | 'approved' | 'rejected';
  assigned_by?: BoxUserMini;
}

// =============================================================================
// Shared Link
// =============================================================================

export interface BoxSharedLink {
  url?: string;
  download_url?: string;
  vanity_url?: string;
  vanity_name?: string;
  effective_access?: 'open' | 'company' | 'collaborators';
  effective_permission?: 'can_edit' | 'can_download' | 'can_preview' | 'no_access';
  is_password_enabled?: boolean;
  unshared_at?: string;
  download_count?: number;
  preview_count?: number;
  access?: 'open' | 'company' | 'collaborators';
  permissions?: SharedLinkPermissions;
}

export interface SharedLinkPermissions {
  can_download?: boolean;
  can_preview?: boolean;
  can_edit?: boolean;
}

// =============================================================================
// Web Link
// =============================================================================

export interface BoxWebLink {
  id: string;
  type: 'web_link';
  name?: string;
  url?: string;
  description?: string;
  etag?: string;
  sequence_id?: string;
  parent?: BoxFolderMini;
  path_collection?: PathCollection;
  created_at?: string;
  modified_at?: string;
  trashed_at?: string;
  purged_at?: string;
  created_by?: BoxUserMini;
  modified_by?: BoxUserMini;
  owned_by?: BoxUserMini;
  shared_link?: BoxSharedLink;
  item_status?: 'active' | 'trashed' | 'deleted';
}

export interface BoxWebLinkMini {
  id: string;
  type: 'web_link';
  name?: string;
  etag?: string;
  sequence_id?: string;
  url?: string;
}

// =============================================================================
// Webhook
// =============================================================================

export interface BoxWebhook {
  id: string;
  type: 'webhook';
  target?: BoxFileMini | BoxFolderMini;
  created_by?: BoxUserMini;
  created_at?: string;
  address?: string;
  triggers?: string[];
}

// =============================================================================
// Event
// =============================================================================

export interface BoxEvent {
  type: 'event';
  event_id?: string;
  created_by?: BoxUserMini;
  event_type?: string;
  session_id?: string;
  source?: BoxFile | BoxFolder | BoxUser | BoxComment | BoxCollaboration | BoxGroup | BoxWebhook | BoxTask | BoxWebLink;
  additional_details?: Record<string, unknown>;
  created_at?: string;
  recorded_at?: string;
  action_by?: BoxUserMini;
}

// =============================================================================
// Metadata
// =============================================================================

export interface BoxMetadataTemplate {
  id?: string;
  type: 'metadata_template';
  scope?: string;
  templateKey?: string;
  displayName?: string;
  hidden?: boolean;
  fields?: MetadataField[];
  copyInstanceOnItemCopy?: boolean;
}

export interface MetadataField {
  id?: string;
  type: 'string' | 'float' | 'date' | 'enum' | 'multiSelect';
  key: string;
  displayName?: string;
  description?: string;
  hidden?: boolean;
  options?: MetadataOption[];
}

export interface MetadataOption {
  id?: string;
  key: string;
}

export interface BoxMetadataInstance {
  $id?: string;
  $type?: string;
  $parent?: string;
  $scope?: string;
  $template?: string;
  $version?: number;
  $typeVersion?: number;
  $canEdit?: boolean;
  [key: string]: unknown;
}

// =============================================================================
// Collection
// =============================================================================

export interface BoxCollection {
  id: string;
  type: 'collection';
  name?: string;
  collection_type?: 'favorites';
}

// =============================================================================
// Search
// =============================================================================

export interface BoxSearchResult {
  type: 'search_result';
  total_count: number;
  limit: number;
  offset: number;
  entries: (BoxFile | BoxFolder | BoxWebLink)[];
}

// =============================================================================
// Recent Item
// =============================================================================

export interface BoxRecentItem {
  type: 'recent_item';
  item?: BoxFile | BoxFolder | BoxWebLink;
  interaction_type?: 'item_preview' | 'item_upload' | 'item_comment' | 'item_open' | 'item_modify';
  interacted_at?: string;
  interaction_shared_link?: string;
}

// =============================================================================
// File Request
// =============================================================================

export interface BoxFileRequest {
  id: string;
  type: 'file_request';
  title?: string;
  description?: string;
  status?: 'active' | 'inactive';
  is_email_required?: boolean;
  is_description_required?: boolean;
  expires_at?: string;
  folder?: BoxFolderMini;
  url?: string;
  etag?: string;
  created_by?: BoxUserMini;
  created_at?: string;
  updated_by?: BoxUserMini;
  updated_at?: string;
}

// =============================================================================
// Folder Lock
// =============================================================================

export interface BoxFolderLock {
  id: string;
  type: 'folder_lock';
  folder?: BoxFolderMini;
  locked_operations?: { move?: boolean; delete?: boolean };
  lock_type?: string;
  created_by?: BoxUserMini;
  created_at?: string;
}

// =============================================================================
// Common
// =============================================================================

export interface BoxPermissions {
  can_delete?: boolean;
  can_download?: boolean;
  can_invite_collaborator?: boolean;
  can_rename?: boolean;
  can_set_share_access?: boolean;
  can_share?: boolean;
  can_annotate?: boolean;
  can_comment?: boolean;
  can_preview?: boolean;
  can_upload?: boolean;
  can_view_annotations_all?: boolean;
  can_view_annotations_self?: boolean;
}

export interface BoxLock {
  id?: string;
  type?: 'lock';
  created_by?: BoxUserMini;
  created_at?: string;
  expired_at?: string;
  is_download_prevented?: boolean;
  app_type?: string;
}

export interface ExpiringEmbedLink {
  access_token?: string;
  expires_in?: number;
  token_type?: 'bearer';
  restricted_to?: { scope?: string; object?: BoxFileMini | BoxFolderMini }[];
  url?: string;
}

export interface WatermarkInfo {
  is_watermarked?: boolean;
}

export interface BoxClassification {
  name?: string;
  definition?: string;
  color?: string;
}

// =============================================================================
// Legal Hold
// =============================================================================

export interface BoxLegalHoldPolicy {
  id: string;
  type: 'legal_hold_policy';
  policy_name?: string;
  description?: string;
  status?: 'active' | 'applying' | 'releasing' | 'released';
  assignment_counts?: { user?: number; folder?: number; file?: number; file_version?: number };
  created_by?: BoxUserMini;
  created_at?: string;
  modified_at?: string;
  deleted_at?: string;
  filter_started_at?: string;
  filter_ended_at?: string;
  release_notes?: string;
}

export interface BoxLegalHoldPolicyAssignment {
  id: string;
  type: 'legal_hold_policy_assignment';
  legal_hold_policy?: { id?: string; type?: 'legal_hold_policy' };
  assigned_to?: BoxFileMini | BoxFolderMini | BoxFileVersion | BoxUserMini;
  assigned_by?: BoxUserMini;
  assigned_at?: string;
  deleted_at?: string;
}

// =============================================================================
// Retention Policy
// =============================================================================

export interface BoxRetentionPolicy {
  id: string;
  type: 'retention_policy';
  policy_name?: string;
  policy_type?: 'finite' | 'indefinite';
  retention_length?: string;
  retention_type?: 'modifiable' | 'non_modifiable';
  status?: 'active' | 'retired';
  description?: string;
  created_by?: BoxUserMini;
  created_at?: string;
  modified_at?: string;
  can_owner_extend_retention?: boolean;
  are_owners_notified?: boolean;
  custom_notification_recipients?: BoxUserMini[];
  assignment_counts?: { enterprise?: number; folder?: number; metadata_template?: number };
}

// =============================================================================
// Sign Request
// =============================================================================

export interface BoxSignRequest {
  id: string;
  type: 'sign-request';
  is_document_preparation_needed?: boolean;
  redirect_url?: string;
  declined_redirect_url?: string;
  are_text_signatures_enabled?: boolean;
  email_subject?: string;
  email_message?: string;
  are_reminders_enabled?: boolean;
  parent_folder?: BoxFolderMini;
  name?: string;
  prefill_tags?: SignRequestPrefillTag[];
  days_valid?: number;
  external_id?: string;
  prepare_url?: string;
  signing_log?: BoxFileMini;
  status?: 'converting' | 'created' | 'sent' | 'viewed' | 'signed' | 'cancelled' | 'declined' | 'error_converting' | 'error_sending' | 'expired' | 'finalizing' | 'error_finalizing';
  signers?: SignRequestSigner[];
  source_files?: BoxFileMini[];
  sign_files?: { files?: BoxFileMini[]; is_ready_for_download?: boolean };
  auto_expire_at?: string;
  template_id?: string;
}

export interface SignRequestSigner {
  email?: string;
  role?: 'signer' | 'approver' | 'final_copy_reader';
  is_in_person?: boolean;
  order?: number;
  embed_url_external_user_id?: string;
  redirect_url?: string;
  declined_redirect_url?: string;
  login_required?: boolean;
  verification_phone_number?: string;
  password?: string;
  signer_group_id?: string;
  suppress_notifications?: boolean;
  has_viewed_document?: boolean;
  signer_decision?: { type?: string; finalized_at?: string; additional_info?: string };
  inputs?: SignRequestSignerInput[];
  embed_url?: string;
  iframeable_embed_url?: string;
}

export interface SignRequestSignerInput {
  type?: 'signature' | 'date' | 'text' | 'checkbox' | 'radio' | 'dropdown';
  page_index?: number;
  document_tag_id?: string;
  text_value?: string;
  checkbox_value?: boolean;
  date_value?: string;
  content_type?: 'initial' | 'stamp' | 'signature' | 'company' | 'title' | 'email' | 'full_name' | 'first_name' | 'last_name' | 'text' | 'date' | 'checkbox' | 'attachment' | 'radio' | 'dropdown';
}

export interface SignRequestPrefillTag {
  document_tag_id?: string;
  text_value?: string;
  checkbox_value?: boolean;
  date_value?: string;
}

// =============================================================================
// Sign Template
// =============================================================================

export interface BoxSignTemplate {
  id: string;
  type: 'sign-template';
  name?: string;
  email_subject?: string;
  email_message?: string;
  days_valid?: number;
  parent_folder?: BoxFolderMini;
  source_files?: BoxFileMini[];
  are_fields_locked?: boolean;
  are_options_locked?: boolean;
  are_recipients_locked?: boolean;
  are_email_settings_locked?: boolean;
  are_files_locked?: boolean;
  signers?: SignTemplateSigner[];
  additional_info?: SignTemplateAdditionalInfo;
  ready_sign_link?: { url?: string; name?: string; instructions?: string; folder_id?: string; is_notification_disabled?: boolean; is_active?: boolean };
  custom_branding?: SignTemplateCustomBranding;
}

export interface SignTemplateSigner {
  email?: string;
  label?: string;
  public_id?: string;
  role?: 'signer' | 'approver' | 'final_copy_reader';
  is_in_person?: boolean;
  order?: number;
  inputs?: SignTemplateSignerInput[];
}

export interface SignTemplateSignerInput {
  type?: 'signature' | 'date' | 'text' | 'checkbox' | 'radio' | 'dropdown';
  page_index?: number;
  document_tag_id?: string;
  label?: string;
  read_only?: boolean;
  content_type?: string;
  is_required?: boolean;
  dropdown_choices?: string[];
  group_id?: string;
  coordinates?: { x?: number; y?: number };
  dimensions?: { width?: number; height?: number };
  date_value?: string;
  text_value?: string;
  checkbox_value?: boolean;
}

export interface SignTemplateAdditionalInfo {
  non_editable?: string[];
  required?: { signers?: string[][] };
}

export interface SignTemplateCustomBranding {
  company_name?: string;
  logo_uri?: string;
  branding_color?: string;
  email_footer_text?: string;
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';
