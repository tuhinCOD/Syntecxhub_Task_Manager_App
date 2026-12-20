export type TaskItem = {
	id: string;
	title: string;
	description: string;
	priority: "low" | "medium" | "high";
	due_date: string | null;
	status: boolean;
	createdAt?: string | null;
	updatedAt?: string | null;
};

export function getTaskStats(tasks: TaskItem[]) {
	const total = tasks.length;
	const completed = tasks.filter((t) => t.status).length;
	const pending = total - completed;
	const rate = total ? Math.round((completed / total) * 100) : 0;
	return { total, completed, pending, rate };
}
