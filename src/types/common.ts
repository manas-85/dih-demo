/**
 * Common types shared across multiple modules
 */

/**
 * Dropdown selection option - used across tickets, locations, and other modules
 */
export interface DropdownSelection {
  id: string;
  value: string;
  displayText: string;
  dropdownGroupValueId?: string;
  valueId?: string;
  selectionOrder?: number;
  isDeleted?: boolean;
}

/**
 * Media file attached to various entities (tickets, locations, etc.)
 */
export interface MediaFile {
  id: string;
  fileName: string;
  fileUrl?: string;
  mediaType?: string;
  fileSize?: number;
  uploadedAt?: string;
  uploadedBy?: string;
  // Location-specific properties
  locationFieldTemplateId?: string;
  locationFieldResponseId?: string;
  mimeType?: string;
  storagePath?: string;
  filePath?: string;
  contentType?: string;
  fileSizeBytes?: number;
  sectionName?: string;
  description?: string;
  createdAt?: Date | string;
  isDeleted?: boolean;
  objectName?: string;
}

/**
 * Filter operator configuration for grid columns
 */
export interface FilterOperator {
  value: string;
  label: string;
  requiresValue?: boolean;
  multiValue?: boolean;
}

/**
 * Filter option for dropdown/select filters
 */
export interface FilterOption {
  value: string;
  label: string;
}

/**
 * User information - basic user details
 */
export interface UserInfo {
  userId: string | null;
  fullName: string;
  email: string;
  profilePictureUrl?: string;
}
