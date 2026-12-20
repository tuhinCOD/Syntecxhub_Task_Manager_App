import { z } from "zod";

export const IdParamsSchema = z.object({
	id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id"),
});

const PasswordSchema = z
	.string()
	.min(6)
	.max(100)
	.regex(/[a-z]/, "Password must contain lowercase letter")
	.regex(/[A-Z]/, "Password must contain uppercase letter")
	.regex(/[^A-Za-z0-9]/, "Password must contain special character");

export const CreateUserSchema = z
	.object({
		name: z.string().min(2).max(100),
		email: z.email(),
		password: PasswordSchema,
		password_confirmation: z.string(),
	})
	.superRefine((data, ctx) => {
		if (data.password !== data.password_confirmation) {
			ctx.addIssue({
				code: "custom",
				path: ["password_confirmation"],
				message: "Password confirmation does not match",
			});
		}
	});

export const UpdateUserSchema = z
	.object({
		name: z.string().min(2).max(100).optional(),
		email: z.email().optional(),
		password: PasswordSchema.optional(),
		password_confirmation: z.string().optional(),
	})
	.superRefine((data, ctx) => {
		if (data.password && data.password !== (data.password_confirmation ?? "")) {
			ctx.addIssue({
				code: "custom",
				path: ["password_confirmation"],
				message: "Password confirmation does not match",
			});
		}
	});
