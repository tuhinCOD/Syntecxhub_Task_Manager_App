import { z } from "zod";

export const IdParamsSchema = z.object({
	id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id"),
});

const DueDateSchema = z.preprocess((value) => {
	if (value === "" || value === null || value === undefined) return null;
	if (value instanceof Date) return value;
	if (typeof value === "string" || typeof value === "number") {
		const date = new Date(value);
		return Number.isNaN(date.getTime()) ? value : date;
	}
	return value;
}, z.date().nullable());

export const CreateTaskSchema = z.object({
	title: z.string().trim().min(1).max(255),
	description: z.string().trim().max(500).optional().default(""),
	priority: z.enum(["low", "medium", "high"]).default("medium"),
	due_date: DueDateSchema.optional().default(null),
	status: z.coerce.boolean().optional().default(false),
});

export const UpdateTaskSchema = z
	.object({
		title: z.string().trim().min(1).max(255).optional(),
		description: z.string().trim().max(500).optional(),
		priority: z.enum(["low", "medium", "high"]).optional(),
		due_date: DueDateSchema.optional(),
		status: z.coerce.boolean().optional(),
	})
	.refine((data) => Object.keys(data).length > 0, {
		message: "At least one field is required",
	});
