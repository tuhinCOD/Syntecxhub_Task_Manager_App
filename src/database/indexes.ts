import {
	emailOtps,
	passwordResetTokens,
	refreshTokens,
	users,
} from "@/modules/auth/database/models/user.js";
import { tasks } from "@/modules/task/database/models/task.js";

export async function ensureIndexes() {
	await Promise.all([
		users.createIndex(
			{ email: 1 },
			{ unique: true, name: "users_email_unique" },
		),
		emailOtps.createIndex({ email: 1 }, { name: "email_otps_email" }),
		emailOtps.createIndex(
			{ expiresAt: 1 },
			{ expireAfterSeconds: 0, name: "email_otps_expiry_ttl" },
		),
		passwordResetTokens.createIndex(
			{ email: 1 },
			{ name: "password_reset_tokens_email" },
		),
		passwordResetTokens.createIndex(
			{ expiresAt: 1 },
			{ expireAfterSeconds: 0, name: "password_reset_tokens_expiry_ttl" },
		),
		refreshTokens.createIndex(
			{ jti: 1 },
			{ unique: true, name: "refresh_tokens_jti_unique" },
		),
		refreshTokens.createIndex(
			{ userId: 1 },
			{ name: "refresh_tokens_user_id" },
		),
		refreshTokens.createIndex(
			{ expiresAt: 1 },
			{ expireAfterSeconds: 0, name: "refresh_tokens_expiry_ttl" },
		),
		tasks.createIndex({ user_id: 1 }, { name: "tasks_user_id" }),
	]);
}
