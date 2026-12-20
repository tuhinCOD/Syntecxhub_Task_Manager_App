import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { Filter } from "mongodb";
import { toObjectId } from "@/database";
import { paginateQuery } from "@/framework/database/paginate";
import { validate } from "@/framework/http/validate";
import logger from "@/framework/logger/logger";
import { emit } from "@/framework/realtime/socket";
import { password } from "@/framework/support/password";
import {
	findUserById,
	sanitizeUser,
} from "@/modules/auth/controllers/auth.helpers.js";
import {
	refreshTokens,
	type User,
	type UserDocument,
	users,
} from "@/modules/auth/database/models/user.js";
import {
	CreateUserSchema,
	IdParamsSchema,
	UpdateUserSchema,
} from "./user.schema.js";

function sendError(res: Response, error: unknown, fallbackMessage: string) {
	if (
		typeof error === "object" &&
		error !== null &&
		"status" in error &&
		"message" in error &&
		"errors" in error
	) {
		const validationError = error as {
			status: number;
			message: string;
			errors: unknown;
		};
		return res.status(validationError.status).json({
			message: validationError.message,
			errors: validationError.errors,
		});
	}

	logger.error(`${fallbackMessage}:`, { error });
	return res
		.status(StatusCodes.INTERNAL_SERVER_ERROR)
		.json({ message: fallbackMessage });
}

/**
 * @swagger
 * /api/user:
 *   get:
 *     tags: [User]
 *     summary: List users
 *     description: Returns a paginated list of users with optional search.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: per_page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User list fetched successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
export const index = async (req: Request, res: Response) => {
	try {
		const search =
			typeof req.query.search === "string" ? req.query.search.trim() : "";

		const filter: Filter<User> = {};
		if (search) {
			filter.$or = [
				{ name: { $regex: search, $options: "i" } },
				{ email: { $regex: search, $options: "i" } },
			];
		}

		const result = await paginateQuery<UserDocument>({
			page: Number(req.query.page) || 1,
			perPage: Number(req.query.per_page) || 15,
			path: `${req.protocol}://${req.get("host")}${req.originalUrl}`,
			total: () => users.countDocuments(filter),
			data: (limit, offset) =>
				users
					.find(filter)
					.sort({ createdAt: -1 })
					.skip(offset)
					.limit(limit)
					.toArray(),
		});

		return res.status(StatusCodes.OK).json({
			message: "User list fetched successfully",
			data: { ...result, data: result.data.map(sanitizeUser) },
		});
	} catch (error) {
		return sendError(res, error, "Failed to fetch users");
	}
};

/**
 * @swagger
 * /api/user/{id}:
 *   get:
 *     tags: [User]
 *     summary: Get a user
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User fetched successfully
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
export const show = async (req: Request, res: Response) => {
	try {
		const { id } = await validate(IdParamsSchema, req.params);
		const user = await findUserById(id);

		if (!user) {
			return res
				.status(StatusCodes.NOT_FOUND)
				.json({ message: "User not found" });
		}

		return res.status(StatusCodes.OK).json({
			message: "User fetched successfully",
			data: sanitizeUser(user),
		});
	} catch (error) {
		return sendError(res, error, "Failed to fetch user");
	}
};

/**
 * @swagger
 * /api/user:
 *   post:
 *     tags: [User]
 *     summary: Create a user
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, password_confirmation]
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *               password_confirmation:
 *                 type: string
 *     responses:
 *       201:
 *         description: User created successfully
 *       422:
 *         description: Validation failed or email already exists
 *       500:
 *         description: Internal server error
 */
export const store = async (req: Request, res: Response) => {
	try {
		const body = await validate(CreateUserSchema, req.body);

		const existing = await users.findOne({ email: body.email });
		if (existing) {
			return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
				message: "Email already exists",
				errors: { email: ["The email has already been taken"] },
			});
		}

		const inserted = await users.insertOne({
			name: body.name,
			email: body.email,
			password: await password.hashPassword(body.password),
			emailVerifiedAt: null,
			createdAt: new Date(),
			updatedAt: new Date(),
		});

		const user = await findUserById(inserted.insertedId);
		emit("user:created", { id: inserted.insertedId.toString() });

		return res.status(StatusCodes.CREATED).json({
			message: "User created successfully",
			data: user ? sanitizeUser(user) : null,
		});
	} catch (error) {
		return sendError(res, error, "Failed to create user");
	}
};

/**
 * @swagger
 * /api/user/{id}:
 *   put:
 *     tags: [User]
 *     summary: Update a user
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *               password_confirmation:
 *                 type: string
 *     responses:
 *       200:
 *         description: User updated successfully
 *       404:
 *         description: User not found
 *       422:
 *         description: Validation failed or email already exists
 *       500:
 *         description: Internal server error
 */
export const update = async (req: Request, res: Response) => {
	try {
		const { id } = await validate(IdParamsSchema, req.params);
		const body = await validate(UpdateUserSchema, req.body);

		const userId = toObjectId(id);
		if (!userId) {
			return res
				.status(StatusCodes.NOT_FOUND)
				.json({ message: "User not found" });
		}

		const existing = await users.findOne({ _id: userId });
		if (!existing) {
			return res
				.status(StatusCodes.NOT_FOUND)
				.json({ message: "User not found" });
		}

		if (body.email && body.email !== existing.email) {
			const duplicate = await users.findOne({ email: body.email });
			if (duplicate) {
				return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
					message: "Email already exists",
					errors: { email: ["The email has already been taken"] },
				});
			}
		}

		const updates: Partial<User> = { updatedAt: new Date() };
		if (body.name !== undefined) updates.name = body.name;
		if (body.email !== undefined) updates.email = body.email;
		if (body.password) {
			updates.password = await password.hashPassword(body.password);
		}

		await users.updateOne({ _id: userId }, { $set: updates });

		const user = await findUserById(id);
		emit("user:updated", { id });

		return res.status(StatusCodes.OK).json({
			message: "User updated successfully",
			data: user ? sanitizeUser(user) : null,
		});
	} catch (error) {
		return sendError(res, error, "Failed to update user");
	}
};

/**
 * @swagger
 * /api/user/{id}:
 *   delete:
 *     tags: [User]
 *     summary: Delete a user
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
export const destroy = async (req: Request, res: Response) => {
	try {
		const { id } = await validate(IdParamsSchema, req.params);
		const userId = toObjectId(id);
		const existing = userId ? await users.findOne({ _id: userId }) : null;

		if (!userId || !existing) {
			return res
				.status(StatusCodes.NOT_FOUND)
				.json({ message: "User not found" });
		}

		await users.deleteOne({ _id: userId });
		await refreshTokens.deleteMany({ userId });
		emit("user:deleted", { id });

		return res.status(StatusCodes.OK).json({
			message: "User deleted successfully",
			data: { id },
		});
	} catch (error) {
		return sendError(res, error, "Failed to delete user");
	}
};
