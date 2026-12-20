import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { Filter } from "mongodb";
import { toObjectId } from "@/database";
import { paginateQuery } from "@/framework/database/paginate";
import { validate } from "@/framework/http/validate";
import logger from "@/framework/logger/logger";
import { emit } from "@/framework/realtime/socket";
import {
	serializeTask,
	type Task,
	type TaskDocument,
	tasks,
} from "@/modules/task/database/models/task.js";
import {
	CreateTaskSchema,
	IdParamsSchema,
	UpdateTaskSchema,
} from "./task.schema.js";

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

function parseBool(value: unknown) {
	if (typeof value === "boolean") return value;
	if (typeof value !== "string") return undefined;
	if (["true", "1", "yes"].includes(value.toLowerCase())) return true;
	if (["false", "0", "no"].includes(value.toLowerCase())) return false;
	return undefined;
}


/**
 * @swagger
 * /api/task:
 *   get:
 *     tags: [Task]
 *     summary: List tasks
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
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high]
 *       - in: query
 *         name: status
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Task list fetched successfully
 */
export const index = async (req: Request, res: Response) => {
	try {
		const search =
			typeof req.query.search === "string" ? req.query.search.trim() : "";
		const priority =
			typeof req.query.priority === "string" ? req.query.priority : "";
		const status = parseBool(req.query.status);
		const userId =
			typeof req.query.user_id === "string"
				? toObjectId(req.query.user_id)
				: null;

		const filter: Filter<Task> = {};
		if (search) {
			filter.$or = [
				{ title: { $regex: search, $options: "i" } },
				{ description: { $regex: search, $options: "i" } },
			];
		}
		if (priority === "low" || priority === "medium" || priority === "high") {
			filter.priority = priority;
		}
		if (typeof status === "boolean") {
			filter.status = status;
		}
		if (userId) filter.user_id = userId;

		const result = await paginateQuery<TaskDocument>({
			page: Number(req.query.page) || 1,
			perPage: Number(req.query.per_page) || 15,
			path: `${req.protocol}://${req.get("host")}${req.originalUrl}`,
			total: () => tasks.countDocuments(filter),
			data: (limit, offset) =>
				tasks
					.find(filter)
					.sort({ createdAt: -1 })
					.skip(offset)
					.limit(limit)
					.toArray(),
		});

		return res.status(StatusCodes.OK).json({
			message: "Task list fetched successfully",
			data: { ...result, data: result.data.map(serializeTask) },
		});
	} catch (error) {
		return sendError(res, error, "Failed to fetch tasks");
	}
};

/**
 * @swagger
 * /api/task/{id}:
 *   get:
 *     tags: [Task]
 *     summary: Get a task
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
 *         description: Task fetched successfully
 *       404:
 *         description: Task not found
 */
export const show = async (req: Request, res: Response) => {
	try {
		const { id } = await validate(IdParamsSchema, req.params);
		const taskId = toObjectId(id);
		const task = taskId ? await tasks.findOne({ _id: taskId }) : null;

		if (!task) {
			return res
				.status(StatusCodes.NOT_FOUND)
				.json({ message: "Task not found" });
		}

		return res.status(StatusCodes.OK).json({
			message: "Task fetched successfully",
			data: serializeTask(task),
		});
	} catch (error) {
		return sendError(res, error, "Failed to fetch task");
	}
};

/**
 * @swagger
 * /api/task:
 *   post:
 *     tags: [Task]
 *     summary: Create a task
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *               due_date:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *               status:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Task created successfully
 *       422:
 *         description: Validation failed
 */
export const store = async (req: Request, res: Response) => {
	try {
		const body = await validate(CreateTaskSchema, req.body);
		const now = new Date();
		const userId = toObjectId(req.auth?.id);

		const inserted = await tasks.insertOne({
			title: body.title,
			description: body.description,
			priority: body.priority,
			due_date: body.due_date,
			status: body.status,
			user_id: userId,
			createdAt: now,
			updatedAt: now,
		});

		const task = await tasks.findOne({ _id: inserted.insertedId });
		emit("task:created", { id: inserted.insertedId.toString() });

		return res.status(StatusCodes.CREATED).json({
			message: "Task created successfully",
			data: task ? serializeTask(task) : null,
		});
	} catch (error) {
		return sendError(res, error, "Failed to create task");
	}
};

/**
 * @swagger
 * /api/task/{id}:
 *   put:
 *     tags: [Task]
 *     summary: Update a task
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
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *               due_date:
 *                 type: string
 *                 format: date-time
 *                 nullable: true
 *               status:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Task updated successfully
 *       404:
 *         description: Task not found
 *       422:
 *         description: Validation failed
 */
export const update = async (req: Request, res: Response) => {
	try {
		const { id } = await validate(IdParamsSchema, req.params);
		const body = await validate(UpdateTaskSchema, req.body);

		const taskId = toObjectId(id);
		const existing = taskId ? await tasks.findOne({ _id: taskId }) : null;
		if (!taskId || !existing) {
			return res
				.status(StatusCodes.NOT_FOUND)
				.json({ message: "Task not found" });
		}

		const updates: Partial<Task> = { updatedAt: new Date() };
		if (body.title !== undefined) updates.title = body.title;
		if (body.description !== undefined) updates.description = body.description;
		if (body.priority !== undefined) updates.priority = body.priority;
		if (body.due_date !== undefined) updates.due_date = body.due_date;
		if (body.status !== undefined) updates.status = body.status;

		await tasks.updateOne({ _id: taskId }, { $set: updates });
		const task = await tasks.findOne({ _id: taskId });
		emit("task:updated", { id });

		return res.status(StatusCodes.OK).json({
			message: "Task updated successfully",
			data: task ? serializeTask(task) : null,
		});
	} catch (error) {
		return sendError(res, error, "Failed to update task");
	}
};

/**
 * @swagger
 * /api/task/{id}:
 *   delete:
 *     tags: [Task]
 *     summary: Delete a task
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
 *         description: Task deleted successfully
 *       404:
 *         description: Task not found
 */
export const destroy = async (req: Request, res: Response) => {
	try {
		const { id } = await validate(IdParamsSchema, req.params);
		const taskId = toObjectId(id);
		const existing = taskId ? await tasks.findOne({ _id: taskId }) : null;

		if (!taskId || !existing) {
			return res
				.status(StatusCodes.NOT_FOUND)
				.json({ message: "Task not found" });
		}

		await tasks.deleteOne({ _id: taskId });
		emit("task:deleted", { id });

		return res.status(StatusCodes.OK).json({
			message: "Task deleted successfully",
			data: { id },
		});
	} catch (error) {
		return sendError(res, error, "Failed to delete task");
	}
};
