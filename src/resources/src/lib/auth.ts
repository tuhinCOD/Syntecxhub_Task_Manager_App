import axios from "axios";

export type AuthUser = {
	id?: string;
	name?: string;
	email?: string;
};

type ApiResponse<T> = { message: string; data?: T };
type AuthData = { user: AuthUser };
type FieldErrors = Record<string, string[]>;

export type ApiError = Error & { errors?: FieldErrors };

let currentUser: AuthUser | null = null;
const listeners = new Set<(user: AuthUser | null) => void>();

export function getAuthUser() {
	return currentUser;
}

export function subscribeAuth(listener: (user: AuthUser | null) => void) {
	listeners.add(listener);
	return () => listeners.delete(listener);
}

export function syncUser(user: AuthUser | null) {
	currentUser = user;
	for (const l of listeners) l(currentUser);
}

export function getErrorMessage(error: unknown) {
	if (error instanceof Error) return error.message;
	return "Request failed";
}

async function request<T>(
	method: "GET" | "POST" | "PUT",
	path: string,
	payload?: unknown,
): Promise<ApiResponse<T>> {
	try {
		const response = await axios.request<ApiResponse<T>>({
			method,
			url: `/api/auth${path}`,
			data: payload,
		});
		return response.data;
	} catch (error: unknown) {
		if (axios.isAxiosError(error)) {
			const data = error.response?.data as {
				message?: string;
				errors?: { fieldErrors?: FieldErrors };
			};
			const err = new Error(
				String(data?.message || error.message || "Request failed"),
			) as ApiError;
			err.errors = data?.errors?.fieldErrors;
			throw err;
		}
		throw new Error("Request failed");
	}
}

export async function getCurrentUser() {
	try {
		const res = await request<AuthUser>("GET", "/me");
		return (res.data ?? null) as AuthUser | null;
	} catch {
		return null;
	}
}

export async function login(payload: {
	email: string;
	password: string;
	remember?: boolean;
}) {
	const data = await request<AuthData>("POST", "/login", payload);
	const user = (data?.data?.user ?? null) as AuthUser | null;
	syncUser(user);
	return data.message || "Login successful";
}

export async function register(payload: {
	name: string;
	email: string;
	password: string;
	password_confirmation: string;
}) {
	const data = await request<AuthData>("POST", "/register", payload);
	const user = (data?.data?.user ?? null) as AuthUser | null;
	syncUser(user);
	return data.message || "Registration successful";
}

export async function logout() {
	try {
		await request<unknown>("POST", "/logout");
	} finally {
		syncUser(null);
	}
}

export async function forgotPassword(payload: { email: string }) {
	const data = await request<unknown>("POST", "/forgot-password", payload);
	return data.message || "If this email exists, an OTP has been sent";
}

export async function verifyResetOtp(payload: { email: string; token: string }) {
	const data = await request<{ reset_url: string }>(
		"POST",
		"/verify-reset-otp",
		payload,
	);
	return {
		message: data.message || "OTP verified successfully",
		resetUrl: data.data?.reset_url || "",
	};
}

export async function resetPasswordByToken(payload: {
	email: string;
	token: string;
	password: string;
	password_confirmation: string;
}) {
	const data = await request<unknown>("POST", "/reset-password-by-token", payload);
	return data.message || "Password reset successfully";
}

export async function resetPassword(payload: {
	current_password: string;
	password: string;
	password_confirmation: string;
}) {
	const data = await request<unknown>("POST", "/reset-password", payload);
	return data.message || "Password reset successfully";
}

export async function verifyEmail(payload: { email: string; token: string }) {
	const data = await request<unknown>("POST", "/verify-email", payload);
	return data.message || "Email verified successfully";
}

export async function updateProfile(payload: { name: string }) {
	const data = await request<AuthData>("PUT", "/profile", payload);
	const user = (data?.data?.user ?? null) as AuthUser | null;
	syncUser(user);
	return data.message || "Profile updated successfully";
}
