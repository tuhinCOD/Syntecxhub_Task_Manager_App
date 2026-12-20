import { createHash, randomBytes } from "node:crypto";
import type { Request, Response } from "express";
import type { ObjectId } from "mongodb";
import { jwtConfig } from "@/config";
import { toObjectId } from "@/database";
import { cookie } from "@/framework/support/cookie";
import { jwt } from "@/framework/support/jwt";
import {
	refreshTokens,
	type UserDocument,
	users,
} from "../database/models/user";

export async function findUserById(
	id: string | ObjectId | null | undefined,
): Promise<UserDocument | null> {
	const userId = toObjectId(id);
	if (!userId) return null;
	return users.findOne({ _id: userId });
}

export function sanitizeUser(user: UserDocument) {
	return {
		id: user._id.toString(),
		name: user.name,
		email: user.email,
		emailVerifiedAt: user.emailVerifiedAt
			? user.emailVerifiedAt.toISOString()
			: null,
		createdAt: user.createdAt ? user.createdAt.toISOString() : null,
		updatedAt: user.updatedAt ? user.updatedAt.toISOString() : null,
	};
}

export function makeResetToken() {
	return randomBytes(4).toString("hex");
}

export function makeEmailVerificationToken() {
	return randomBytes(4).toString("hex");
}

export function hashResetToken(token: string) {
	return createHash("sha256").update(token).digest("hex");
}

export function hashEmailVerificationToken(token: string) {
	return createHash("sha256").update(token).digest("hex");
}

export async function revokeCurrentRefreshToken(req: Request) {
	const token = await cookie.getRefresh(req);
	if (!token) return;

	const payload = jwt.verifyToken(token, "refresh");
	if (payload?.jti) {
		await refreshTokens.deleteMany({ jti: payload.jti as string });
	}
}

export async function issueTokens(
	res: Response,
	user: UserDocument,
	options?: { remember?: boolean },
) {
	const remember = !!options?.remember;
	const refreshExpiry = remember
		? jwtConfig.refreshRememberExpirySeconds
		: jwtConfig.refreshExpirySeconds;
	const accessToken = jwt.generateToken(
		{
			id: user._id.toString(),
			email: user.email,
			remember,
		},
		"access",
	);
	const refreshToken = jwt.generateToken(
		{
			id: user._id.toString(),
			email: user.email,
			remember,
		},
		"refresh",
		refreshExpiry,
	);

	if (refreshToken.jti) {
		await refreshTokens.insertOne({
			userId: user._id,
			jti: refreshToken.jti,
			revoked: false,
			expiresAt: new Date(refreshToken.exp * 1000),
			createdAt: new Date(),
		});
	}

	cookie.setAuth(res, accessToken.token);
	cookie.setRefresh(res, refreshToken.token, refreshExpiry);

	return { accessToken: accessToken.token, refreshToken: refreshToken.token };
}
