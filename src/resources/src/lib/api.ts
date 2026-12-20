import axios from "axios";

type ApiResponse<T> = { message: string; data?: T };
export type FieldErrors = Record<string, string[]>;

export type ApiError = Error & { errors?: FieldErrors };

async function request<T>(
	method: "GET" | "POST" | "PUT" | "DELETE",
	path: string,
	payload?: unknown,
	params?: Record<string, unknown>,
): Promise<ApiResponse<T>> {
	try {
		const response = await axios.request<ApiResponse<T>>({
			method,
			url: `/api${path}`,
			data: payload,
			params,
		});
		return response.data;
	} catch (error: unknown) {
		if (axios.isAxiosError(error)) {
			const data = error.response?.data as {
				message?: string;
				errors?: { fieldErrors?: FieldErrors } | FieldErrors;
			};
			const err = new Error(
				String(data?.message || error.message || "Request failed"),
			) as ApiError;
			const errors = data?.errors as
				| { fieldErrors?: FieldErrors }
				| FieldErrors
				| undefined;
			err.errors =
				errors && "fieldErrors" in errors
					? (errors.fieldErrors as FieldErrors)
					: (errors as FieldErrors | undefined);
			throw err;
		}
		throw new Error("Request failed");
	}
}

export const api = {
	get: <T>(path: string, params?: Record<string, unknown>) =>
		request<T>("GET", path, undefined, params),
	post: <T>(path: string, payload?: unknown) =>
		request<T>("POST", path, payload),
	put: <T>(path: string, payload?: unknown) => request<T>("PUT", path, payload),
	delete: <T>(path: string) => request<T>("DELETE", path),
};

export function getApiErrorMessage(error: unknown) {
	if (error instanceof Error) return error.message;
	return "Request failed";
}
