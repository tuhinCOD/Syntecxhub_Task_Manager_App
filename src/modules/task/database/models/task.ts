import type { ObjectId, WithId } from "mongodb";
import { db } from "@/database/index.js";

export type TaskPriority = "low" | "medium" | "high";

export interface Task {
	_id?: ObjectId;
	title: string;
	description: string;
	priority: TaskPriority;
	due_date: Date | null;
	status: boolean;
	user_id: ObjectId | null;
	createdAt: Date;
	updatedAt: Date;
}

export type TaskDocument = WithId<Task>;

export const tasks = db.collection<Task>("tasks");

export function serializeTask(task: TaskDocument) {
	return {
		id: task._id.toString(),
		title: task.title,
		description: task.description,
		priority: task.priority,
		due_date: task.due_date ? task.due_date.toISOString() : null,
		status: task.status,
		user_id: task.user_id ? task.user_id.toString() : null,
		createdAt: task.createdAt ? task.createdAt.toISOString() : null,
		updatedAt: task.updatedAt ? task.updatedAt.toISOString() : null,
	};
}

export type SerializedTask = ReturnType<typeof serializeTask>;
