import { users } from "@/modules/auth/database/models/user.js";
import { tasks } from "@/modules/task/database/models/task.js";

export const table = tasks;

export default async function TaskSeeder() {
	const now = new Date();
	const adminUser = await users.findOne({ email: "admin@example.com" });
	const normalUser = await users.findOne({ email: "user@example.com" });
	const rows = [
		{
			title: "Set up project board",
			description: "Create initial task columns and workflow rules.",
			priority: "high" as const,
			due_date: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
			status: false,
			user_id: adminUser?._id ?? null,
		},
		{
			title: "Write API documentation",
			description: "Document task endpoints and request/response examples.",
			priority: "medium" as const,
			due_date: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
			status: false,
			user_id: normalUser?._id ?? null,
		},
		{
			title: "Review backlog",
			description: "Triage old tasks and close stale items.",
			priority: "low" as const,
			due_date: null,
			status: true,
			user_id: adminUser?._id ?? null,
		},
	];

	for (const row of rows) {
		await tasks.insertOne({ ...row, createdAt: now, updatedAt: now });
	}

	console.log("Task seeder completed");
}
