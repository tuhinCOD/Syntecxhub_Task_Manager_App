import { type CSSProperties, type FormEvent, useEffect, useState } from "react";

import { type ApiError, api, getApiErrorMessage } from "@/lib/api";
import type { TaskItem } from "@/components/tasks/taskTypes";

type AddTaskFormProps = {
	onSuccess?: () => void;
	taskId?: string;
	mode?: "create" | "update";
	initialValues?: Partial<Pick<TaskItem, "title" | "description" | "priority" | "due_date" | "status">>;
};

const initialForm = {
	title: "",
	description: "",
	priority: "medium" as "low" | "medium" | "high",
	due_date: "",
	status: false,
};

function toLocalInput(value: string | null | undefined) {
	if (!value) return "";
	const d = new Date(value);
	if (Number.isNaN(d.getTime())) return "";
	const pad = (n: number) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const radioStyle: CSSProperties = { width: 5, height: 5, fontSize: 6, marginTop: 0 };

export function AddTaskForm({ onSuccess, taskId, mode = "create", initialValues }: AddTaskFormProps) {
	const [form, setForm] = useState(initialForm);
	const [errors, setErrors] = useState<Record<string, string[]>>({});
	const [message, setMessage] = useState("");
	const [saving, setSaving] = useState(false);
	const isUpdate = mode === "update";

	useEffect(() => {
		if (!initialValues) {
			setForm(initialForm);
			return;
		}
		setForm({
			title: initialValues.title ?? "",
			description: initialValues.description ?? "",
			priority: initialValues.priority ?? "medium",
			due_date: toLocalInput(initialValues.due_date),
			status: initialValues.status ?? false,
		});
	}, [initialValues]);

	const onSubmit = async (e: FormEvent) => {
		e.preventDefault();
		setErrors({});
		setMessage("");
		setSaving(true);
		try {
			const payload = {
				...form,
				due_date: form.due_date ? new Date(form.due_date).toISOString() : null,
			};
			if (isUpdate && taskId) {
				await api.put(`/task/${taskId}`, payload);
			} else {
				await api.post("/task", payload);
			}
			if (!isUpdate) setForm(initialForm);
			onSuccess?.();
		} catch (error) {
			setErrors((error as ApiError).errors ?? {});
			setMessage(getApiErrorMessage(error));
		} finally {
			setSaving(false);
		}
	};

	return (
		<form onSubmit={onSubmit} className="row g-2">
			{message ? (
				<div className="col-12">
					<div className="alert alert-danger py-2 mb-0">{message}</div>
				</div>
			) : null}
			<div className="col-12">
				<label className="form-label small mb-1" htmlFor="task-title">Title</label>
				<input id="task-title" className="form-control form-control-sm" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required />
				<small className="text-danger">{errors.title?.[0]}</small>
			</div>
			<div className="col-12">
				<label className="form-label small mb-1" htmlFor="task-description">Description</label>
				<textarea id="task-description" className="form-control form-control-sm" rows={2} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
				<small className="text-danger">{errors.description?.[0]}</small>
			</div>
			<div className="col-md-6">
				<label className="form-label small mb-1" htmlFor="task-priority">Priority</label>
				<select id="task-priority" className="form-select form-select-sm" value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value as "low" | "medium" | "high" }))}>
					<option value="low">Low</option>
					<option value="medium">Medium</option>
					<option value="high">High</option>
				</select>
				<small className="text-danger">{errors.priority?.[0]}</small>
			</div>
			<div className="col-md-6">
				<label className="form-label small mb-1" htmlFor="task-due-date">Due Date</label>
				<input id="task-due-date" type="datetime-local" className="form-control form-control-sm" value={form.due_date} onChange={(e) => setForm((p) => ({ ...p, due_date: e.target.value }))} />
				<small className="text-danger">{errors.due_date?.[0]}</small>
			</div>
			<div className="col-12">
				<div className="form-label small mb-1">Status</div>
				<div className="d-flex align-items-center gap-3">
					<div className="form-check mb-0" style={{ minHeight: 0, lineHeight: 1 }}>
						<input id="task-completed" className="form-check-input task-radio" style={radioStyle} type="radio" name="task-status" checked={form.status === true} onChange={() => setForm((p) => ({ ...p, status: true }))} />
						<label className="form-check-label small" htmlFor="task-completed" style={{ fontSize: 10 }}>Completed</label>
					</div>
					<div className="form-check mb-0" style={{ minHeight: 0, lineHeight: 1 }}>
						<input id="task-in-progress" className="form-check-input task-radio" style={radioStyle} type="radio" name="task-status" checked={form.status === false} onChange={() => setForm((p) => ({ ...p, status: false }))} />
						<label className="form-check-label small" htmlFor="task-in-progress" style={{ fontSize: 10 }}>In Progress</label>
					</div>
				</div>
			</div>
			<div className="col-12">
				<button type="submit" className="btn btn-sm to-add-btn w-100 py-1" disabled={saving}>
					<i className={`bi ${isUpdate ? "bi-arrow-clockwise" : "bi-plus-lg"} me-1`} />
					{saving ? (isUpdate ? "Updating..." : "Creating...") : isUpdate ? "Update Task" : "Create Task"}
				</button>
			</div>
		</form>
	);
}
