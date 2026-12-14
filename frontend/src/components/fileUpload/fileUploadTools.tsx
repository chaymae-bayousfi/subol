import type { ApiUpload } from "@/context/AuthContextValue";

interface UploadFileOptions {
	url: string;
	file: File;
	apiUpload: ApiUpload;
	fieldName?: string;
	onProgress?: (progress: number) => void;
	method?: "POST" | "PATCH" | "PUT";
	allowedTypes: string[];
	maxSize?: number;
}

export const validateFile = (
		file: File,
		allowedTypes: string[],
		maxSize = 5 * 1024 * 1024,
): string | null => {
	if (!allowedTypes.includes(file.type)) {
		return "This file type is not supported.";
	}

	if (file.size > maxSize) {
		return "File must be smaller than 5 MB.";
	}

	return null;
};

export const validateImageFile = (file: File): string | null => {
	return validateFile(file, [
		"image/jpeg",
		"image/png",
		"image/webp",
	]);
};

export const uploadFile = async <T,>({
	url,
	file,
	apiUpload,
	fieldName = "file",
	onProgress,
	method = "POST",
	allowedTypes,
	maxSize = 5 * 1024 * 1024,
}: UploadFileOptions): Promise<T> => {

	const validationError = validateFile(file,allowedTypes,maxSize);

	if (validationError) 
	{
		throw new Error(validationError);
	}

	const formData = new FormData();
	formData.append(fieldName, file);

	return apiUpload<T>(url, formData, {
		method,
		onProgress,
	});
};