// File storage and upload type definitions

export interface FileUploadOptions {
  bucket: string;
  path: string;
  file: File;
  maxSize?: number;
  allowedTypes?: string[];
}

export interface FileUploadResult {
  success: boolean;
  url?: string;
  error?: string;
  fileName?: string;
  fileSize?: number;
}

export interface StorageBucket {
  id: string;
  name: string;
  public: boolean;
  created_at: string;
  updated_at: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export type FileUploadCallback = (progress: UploadProgress) => void;