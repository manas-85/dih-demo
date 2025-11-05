/**
 * File validation utilities for ticket creation and editing
 */

/**
 * Maximum allowed file size: 10MB
 */
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

/**
 * Validation result for a single file
 */
export interface FileValidationResult {
  isValid: boolean;
  reason?: 'empty' | 'size';
  errorMessage?: string;
}

/**
 * Validates a single file against size and empty checks
 * @param file - The file to validate
 * @returns FileValidationResult with validation status and error message if invalid
 */
export function validateFile(file: File): FileValidationResult {
  // Check if file is empty
  if (file.size === 0) {
    return {
      isValid: false,
      reason: 'empty',
      errorMessage: `File "${file.name}" is empty and cannot be uploaded.`,
    };
  }

  // Check if file exceeds size limit
  if (file.size > MAX_FILE_SIZE) {
    const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
    return {
      isValid: false,
      reason: 'size',
      errorMessage: `File "${file.name}" (${fileSizeMB}MB) exceeds the maximum size limit of 10MB and cannot be uploaded.`,
    };
  }

  return { isValid: true };
}

/**
 * Validates multiple files and returns separated valid and invalid files
 * @param files - Array of files to validate
 * @returns Object with validFiles array and rejectedFiles array with validation details
 */
export function validateFiles(files: File[]): {
  validFiles: File[];
  rejectedFiles: Array<{ file: File; result: FileValidationResult }>;
} {
  const validFiles: File[] = [];
  const rejectedFiles: Array<{ file: File; result: FileValidationResult }> = [];

  files.forEach((file: File) => {
    const validationResult = validateFile(file);
    if (validationResult.isValid) {
      validFiles.push(file);
    } else {
      rejectedFiles.push({ file, result: validationResult });
    }
  });

  return { validFiles, rejectedFiles };
}

/**
 * Filters files to only include valid ones (for use in upload functions)
 * @param files - Array of files to filter
 * @returns Array of valid files
 */
export function filterValidFiles(files: File[]): File[] {
  return files.filter((file: File) => validateFile(file).isValid);
}

