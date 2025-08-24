import { supabase } from '@/integrations/supabase/client';
import type { FileUploadOptions, FileUploadResult, UploadProgress, FileUploadCallback } from '@/types/storage';
import { logger } from './logger';

export async function uploadDocument(
  options: FileUploadOptions,
  onProgress?: FileUploadCallback
): Promise<FileUploadResult> {
  try {
    const { bucket, path, file, maxSize = 10 * 1024 * 1024, allowedTypes = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'] } = options;

    // Validate file size
    if (file.size > maxSize) {
      return {
        success: false,
        error: `File size exceeds maximum allowed size of ${maxSize / (1024 * 1024)}MB`
      };
    }

    // Validate file type
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedTypes.includes(fileExtension)) {
      return {
        success: false,
        error: `File type ${fileExtension} is not allowed. Allowed types: ${allowedTypes.join(', ')}`
      };
    }

    // Generate unique filename
    const timestamp = Date.now();
    const fileName = `${timestamp}-${file.name}`;
    const filePath = `${path}/${fileName}`;

    // Simulate progress if callback provided
    if (onProgress) {
      const progressInterval = setInterval(() => {
        // This is a simulation - real implementation would track actual upload progress
        onProgress({ loaded: file.size * 0.5, total: file.size, percentage: 50 });
      }, 100);

      setTimeout(() => clearInterval(progressInterval), 500);
    }

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      logger.error('Document upload failed:', { error, bucket, filePath });
      return {
        success: false,
        error: error.message
      };
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    if (onProgress) {
      onProgress({ loaded: file.size, total: file.size, percentage: 100 });
    }

    logger.info('Document uploaded successfully:', { bucket, filePath, fileName });

    return {
      success: true,
      url: publicUrl,
      fileName,
      fileSize: file.size
    };

  } catch (error) {
    logger.error('Document upload error:', { error, options });
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown upload error'
    };
  }
}

export async function deleteDocument(bucket: string, path: string): Promise<boolean> {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);

    if (error) {
      logger.error('Document deletion failed:', { error, bucket, path });
      return false;
    }

    logger.info('Document deleted successfully:', { bucket, path });
    return true;

  } catch (error) {
    logger.error('Document deletion error:', { error, bucket, path });
    return false;
  }
}