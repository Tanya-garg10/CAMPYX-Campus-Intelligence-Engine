import type { IStorageService } from '@/src/services/interfaces';

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB limit for browser localStorage safety
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export class LocalDataUrlStorageService implements IStorageService {
  validateImageFile(file: File): { valid: boolean; error?: string } {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return {
        valid: false,
        error: 'Please upload a JPEG, PNG, or WebP image file.',
      };
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return {
        valid: false,
        error: 'Image size must be 2 MB or smaller for local demo persistence.',
      };
    }
    return { valid: true };
  }

  async uploadComplaintAttachment(
    file: File
  ): Promise<{ url: string; fileName: string; sizeBytes: number }> {
    const check = this.validateImageFile(file);
    if (!check.valid) {
      throw new Error(check.error);
    }

    const url = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to read uploaded image file.'));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read uploaded image file.'));
      reader.readAsDataURL(file);
    });

    return {
      url,
      fileName: file.name,
      sizeBytes: file.size,
    };
  }
}
