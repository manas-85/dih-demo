export interface UploadFileResponse {
  objectName: string;
  objectPath: string;
  fileName: string;
  version: number;
  fileSizeBytes: number;
  contentType: string;
  uploadedAt: string;
  isDeleted: boolean;
}

export interface DownloadFileResponse {
  fileStream: string;
  contentType: string;
  fileDownloadName: string;
  lastModified: string;
  entityTag: {
    tag: {
      buffer: string;
      offset: number;
      length: number;
      value: string;
      hasValue: boolean;
    };
  };
}
