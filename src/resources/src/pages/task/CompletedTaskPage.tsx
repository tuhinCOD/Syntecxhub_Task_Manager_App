import { type CSSProperties, type FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import { api, getApiErrorMessage } from "@/lib/api";
import TaskStatisticsCard from "@/components/tasks/TaskStatisticsCard";
import RecentActivityCard from "@/components/tasks/RecentActivityCard";
import type { TaskItem } from "@/components/tasks/taskTypes";
import "../dashboard/DashboardPage.scss";

type Task = TaskItem;
type Paginated<T> = { data: T[] };
type SortKey = "newest" | "oldest" | "priority";

const priorityRank: Record<Task["priority"], number> = { high: 0, medium: 1, low: 2 };

function fmtShort(dateStr: string | null | undefined) {
	if (!dateStr) return "-";
	const d = new Date(dateStr);
	if (Number.isNaN(d.getTime())) return "-";
	return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function CompletedTaskPage() {
	const [items, setItems] = useState<Task[]>([]);
	const [loading, setLoading] = useState(true);
	const [message, setMessage] = useState("");
	const [sort, setSort] = useState<SortKey>("newest");
	const [editing, setEditing] = useState<Task | null>(null);
	const [deleting, setDeleting] = useState<Task | null>(null);
	const [deleteBusy, setDeleteBusy] = useState(false);

	const load = useCallback(async () => {
		setLoading(true);
		setMessage("");
		try {
			const res = await api.get<Paginated<Task>>("/task", { per_page: 200, page: 1 });
			setItems((res.data as Paginated<Task> | undefined)?.data ?? []);
		} catch (error) {
			setMessage(getApiErrorMessage(error));
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		void load();
	}, [load]);

	useEffect(() => {
		document.body.style.overflow = !!editing || !!deleting ? "hidden" : "";
		return () => {
			document.body.style.overflow = "";
		};
	}, [editing, deleting]);

	const completed = useMemo(() => items.filter((t) => t.status), [items]);

	const sorted = useMemo(() => {
		const list = [...completed];
		list.sort((a, b) => {
			if (sort === "priority") return priorityRank[a.priority] - priorityRank[b.priority];
			const da = new Date(a.createdAt || 0).getTime();
			const db = new Date(b.createdAt || 0).getTime();
			return sort === "newest" ? db - da : da - db;
		});
		return list;
	}, [completed, sort]);

	const confirmDelete = async () => {
		if (!deleting) return;
		setDeleteBusy(true);
		setMessage("");
		try {
			await api.delete(`/task/${deleting.id}`);
			setDeleting(null);
			await load();
		} catch (error) {
			setMessage(getApiErrorMessage(error));
		} finally {
			setDeleteBusy(false);
		}
	};

	const priorityBadge = (p: Task["priority"]): CSSProperties => {
		const map = {
			low: { background: "#e0f7e9", color: "#34885a" },
			medium: { background: "#fff0df", color: "#dc792a" },
			high: { background: "#ffe5e5", color: "#ce3838" },
		} as const;
		return { ...map[p], fontSize: 11, padding: "4px 8px", borderRadius: 7, marginLeft: 9 };
	};

	const sortBtn = (key: SortKey, icon: string, label: string) => {
		const active = sort === key;
		return (
			<button type="button" className="btn btn-sm border-0" onClick={() => setSort(key)} style={{ background: active ? "#fff" : "transparent", color: active ? "#74418c" : "#555", borderRadius: 8, padding: "8px 12px", fontSize: 12, boxShadow: active ? "0 2px 5px rgba(0,0,0,.08)" : "none", whiteSpace: "nowrap" }}>
				<i className={`bi ${icon} me-1`} />
				{label}
			</button>
		);
	};

	return (
		<div className="container-fluid p-3 task-overview-page">
			{message ? <div className="alert alert-danger py-2">{message}</div> : null}

			<div className="row g-4">
				<div className="col-lg-8">
					<div className="d-flex justify-content-between align-items-center gap-3 flex-wrap mb-2">
						<div>
							<h2 className="fw-bold mb-1" style={{ fontSize: 29, letterSpacing: "-.5px", color: "#29313b" }}>
								<i className="bi bi-list-check me-2" style={{ color: "#9b61b8", fontSize: 22 }} />
								Completed Task
							</h2>
							<p className="mb-0 ms-4 ps-2" style={{ color: "#858585", fontSize: 13 }}>
								{loading ? "Loading..." : `${completed.length} task${completed.length === 1 ? "" : "s"} completed`}
							</p>
						</div>

						<div className="bg-white border rounded-4 shadow-sm p-2">
							<div className="d-flex align-items-center gap-2">
								<span style={{ color: "#444", fontSize: 13, whiteSpace: "nowrap" }}>
									<i className="bi bi-funnel me-2" style={{ color: "#9b61b8", fontSize: 16 }} />
									Sort by:
								</span>
								<div className="d-flex gap-1 p-1 rounded-3" style={{ background: "#faf9fc" }}>
									{sortBtn("newest", "bi-sort-down", "Newest")}
									{sortBtn("oldest", "bi-sort-up", "Oldest")}
									{sortBtn("priority", "bi-award", "Priority")}
								</div>
							</div>
						</div>
					</div>

					<div className="d-flex flex-column" style={{ gap: 23, marginTop: 23 }}>
						{loading ? (
							<div className="bg-white border rounded-4 shadow-sm p-4 text-center text-muted">Loading...</div>
						) : sorted.length === 0 ? (
							<div className="bg-white border rounded-4 shadow-sm p-4 text-center text-muted">No completed tasks.</div>
						) : (
							sorted.map((t) => (
								<div key={t.id} className="bg-white border rounded-4 shadow-sm p-4" style={{ borderLeft: "4px solid #f3ebf8" }}>
									<div className="d-flex justify-content-between gap-3">
										<div>
											<div className="d-flex align-items-center flex-wrap">
												<span className="fw-semibold" style={{ fontSize: 16, color: "#30343a" }}>{t.title}</span>
												<span style={priorityBadge(t.priority)}>{t.priority.charAt(0).toUpperCase() + t.priority.slice(1)}</span>
											</div>
											<p className="mb-0 mt-2" style={{ color: "#777", fontSize: 13 }}>{t.description || "-"}</p>
										</div>

										<div className="d-flex flex-column align-items-end" style={{ minWidth: 120 }}>
											<div className="dropdown">
												<button className="btn p-0 border-0 bg-transparent" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Task actions" style={{ color: "#858585", fontSize: 19, lineHeight: 1 }}>
													<i className="bi bi-three-dots-vertical" />
												</button>
												<ul className="dropdown-menu dropdown-menu-end border-0 shadow rounded-4 p-1" style={{ minWidth: 170 }}>
													<li><button className="dropdown-item rounded-3 py-2" type="button" onClick={() => setEditing(t)} style={{ fontSize: 13 }}><i className="bi bi-pencil me-2" style={{ color: "#9154ad" }} />Edit Task</button></li>
													<li><button className="dropdown-item rounded-3 py-2" type="button" onClick={() => setDeleting(t)} style={{ fontSize: 13 }}><i className="bi bi-trash me-2" style={{ color: "#d9534f" }} />Delete Task</button></li>
												</ul>
											</div>
											<div className="mt-2 text-end" style={{ color: "#858585", fontSize: 12 }}>
												<div><i className="bi bi-calendar3 me-1" />{fmtShort(t.due_date)}</div>
												<div className="mt-1"><i className="bi bi-clock-history me-1" />Created {fmtShort(t.createdAt)}</div>
											</div>
										</div>
									</div>
								</div>
							))
						)}
					</div>
				</div>

				<div className="col-lg-4">
					<TaskStatisticsCard tasks={items} loading={loading} />
					<RecentActivityCard tasks={items} loading={loading} />
				</div>
			</div>

			{editing ? (
				<div className="modal fade show d-flex align-items-center justify-content-center overflow-y-auto" tabIndex={-1} role="dialog" aria-modal="true" style={{ backgroundColor: "rgba(0,0,0,.45)" }} onMouseDown={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
					<div className="modal-dialog modal-dialog-centered w-100 mx-3 mx-sm-auto my-auto">
						<div className="modal-content border-0 rounded-4 shadow">
							<div className="modal-header">
								<h5 className="modal-title">Edit Task</h5>
								<button type="button" className="btn-close" aria-label="Close" onClick={() => setEditing(null)} />
							</div>
							<div className="modal-body">
								<EditCompletedTaskForm task={editing} onSuccess={() => { setEditing(null); void load(); }} />
							</div>
						</div>
					</div>
				</div>
			) : null}

			{deleting ? (
				<div className="modal fade show d-flex align-items-center justify-content-center overflow-y-auto" tabIndex={-1} role="dialog" aria-modal="true" style={{ backgroundColor: "rgba(0,0,0,.45)" }} onMouseDown={(e) => { if (e.target === e.currentTarget && !deleteBusy) setDeleting(null); }}>
					<div className="modal-dialog modal-dialog-centered w-100 mx-3 mx-sm-auto my-auto">
						<div className="modal-content border-0 rounded-4 shadow">
							<div className="modal-header">
								<h5 className="modal-title">Delete Task</h5>
								<button type="button" className="btn-close" aria-label="Close" onClick={() => setDeleting(null)} disabled={deleteBusy} />
							</div>
							<div className="modal-body">Are you sure you want to delete "{deleting.title}"?</div>
							<div className="modal-footer border-0 pt-0">
								<button type="button" className="btn btn-light" onClick={() => setDeleting(null)} disabled={deleteBusy}>Cancel</button>
								<button type="button" className="btn btn-danger" onClick={() => void confirmDelete()} disabled={deleteBusy}>
									{deleteBusy ? "Deleting..." : "Delete"}
								</button>
							</div>
						</div>
					</div>
				</div>
			) : null}
		</div>
	);
}

function EditCompletedTaskForm({ task, onSuccess }: { task: Task; onSuccess: () => void }) {
	const [title, setTitle] = useState(task.title);
	const [description, setDescription] = useState(task.description);
	const [priority, setPriority] = useState<Task["priority"]>(task.priority);
	const [dueDate, setDueDate] = useState(() => {
		if (!task.due_date) return "";
		const d = new Date(task.due_date);
		if (Number.isNaN(d.getTime())) return "";
		const pad = (n: number) => String(n).padStart(2, "0");
		return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
	});
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	const submit = async (e: FormEvent) => {
		e.preventDefault();
		setSaving(true);
		setError("");
		try {
			await api.put(`/task/${task.id}`, {
				title,
				description,
				priority,
				due_date: dueDate ? new Date(dueDate).toISOString() : null,
				status: true,
			});
			onSuccess();
		} catch (err) {
			setError(getApiErrorMessage(err));
		} finally {
			setSaving(false);
		}
	};

	return (
		<form onSubmit={submit} className="row g-2">
			{error ? <div className="col-12"><div className="alert alert-danger py-2 mb-0">{error}</div></div> : null}
			<div className="col-12">
				<label className="form-label small mb-1" htmlFor="ct-title">Title</label>
				<input id="ct-title" className="form-control form-control-sm" value={title} onChange={(e) => setTitle(e.target.value)} required />
			</div>
			<div className="col-12">
				<label className="form-label small mb-1" htmlFor="ct-desc">Description</label>
				<textarea id="ct-desc" className="form-control form-control-sm" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
			</div>
			<div className="col-md-6">
				<label className="form-label small mb-1" htmlFor="ct-priority">Priority</label>
				<select id="ct-priority" className="form-select form-select-sm" value={priority} onChange={(e) => setPriority(e.target.value as Task["priority"])}>
					<option value="low">Low</option>
					<option value="medium">Medium</option>
					<option value="high">High</option>
				</select>
			</div>
			<div className="col-md-6">
				<label className="form-label small mb-1" htmlFor="ct-due">Due Date</label>
				<input id="ct-due" type="datetime-local" className="form-control form-control-sm" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
			</div>
			<div className="col-12">
				<button type="submit" className="btn btn-sm to-add-btn w-100 py-1" disabled={saving}>
					<i className="bi bi-arrow-clockwise me-1" />
					{saving ? "Updating..." : "Update Task"}
				</button>
			</div>
		</form>
	);
}
