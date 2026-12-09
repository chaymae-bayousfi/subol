
export const MAX_FILES = 5;

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export const MAX_POST_CONTENT_LENGTH = 5000;

export const ALLOWED_FILE_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp",
	"application/pdf",
	"text/plain",
];

// Validate a selected file
export function validatePostFile(file: File): string | null
{
	if (!ALLOWED_FILE_TYPES.includes(file.type)) {
	  return `${file.name}: This file type is not supported.`;
	}

	if (file.size > MAX_FILE_SIZE) {
	  return `${file.name}: The maximum file size is 5 MB.`;
	}

	return null;
}

// Format file size for display
export function formatFileSize(bytes: number): string {
	if (bytes < 1024 * 1024) {
	  return `${(bytes / 1024).toFixed(1)} KB`;
	}

	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Create a preview URL for image files
export function createAttachmentPreview(file: File): string | undefined {
	if (!file.type.startsWith("image/")) {
	  return undefined;
	}

	return URL.createObjectURL(file);
}

// Release an image preview URL
export function revokeAttachmentPreview( previewUrl?: string): void {
	if (previewUrl) {
	  URL.revokeObjectURL(previewUrl);
	}
}
