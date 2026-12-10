
import axios from "axios";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp",
];


export const validateImageFile = (file: File): string | null => {

	if (!ALLOWED_IMAGE_TYPES.includes(file.type))
	{
		return "Only JPG, PNG and WebP are allowed";
	}

	if (file.size > MAX_IMAGE_SIZE)
	{
		return "Image must be smaller than 5 MB";
	}

	return null;
};

interface UploadFileOptions {
	url: string;
	file: File;
	accessToken: string;
	fieldName?: string;
	onProgress?: (progress: number) => void;
	method?: "POST" | "PATCH" | "PUT";
}


export const uploadFile = async <T,>({
	url,
	file,
	accessToken,
	fieldName = "file",
	onProgress,
	method = "POST",
}: UploadFileOptions): Promise<T> => {


	const validationError = validateImageFile(file);

	if (validationError)
	{
		throw new Error(validationError);
	}

	const formData = new FormData();
	formData.append(fieldName, file);

	const response = await axios.request<T>({
		url,
		method,
		data: formData,
		headers: {
		Authorization: `Bearer ${accessToken}`,
		},

		onUploadProgress: (event) => {
			if (event.total)
			{
				const percentage = Math.min(
					100,
					Math.round((event.loaded * 100) / event.total)
				);

				onProgress?.(percentage);
			}
			},
	});

	return response.data;
};

