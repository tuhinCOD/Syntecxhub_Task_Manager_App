import { type CSSProperties, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { api, getApiErrorMessage } from "@/lib/api";
import { AddTaskForm } from "@/pages/task/AddTaskPage";
import TaskStatisticsCard from "@/components/tasks/TaskStatisticsCard";
import RecentActivityCard from "@/components/tasks/RecentActivityCard";
import type { TaskItem } from "@/components/tasks/taskTypes";
import "./DashboardPage.scss";

type Task = TaskItem;
type Paginated<T> = { data: T[] };

type Filter = "all" | "today" | "week" | "low" | "medium" | "high";

function isToday(dateStr: string | null) {
	if (!dateStr) return false;
	const d = new Date(dateStr);
	const now = new Date();
	return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}

function isThisWeek(dateStr: string | null) {
	if (!dateStr) return false;
	const d = new Date(dateStr);
	const now = new Date();
	const start = new Date(now);
	start.setHours(0, 0, 0, 0);
	start.setDate(now.getDate() - now.getDay());
	const end = new Date(start);
	end.setDate(start.getDate() + 7);
	return d >= start && d < end;
}

function fmtShort(dateStr: string | null | undefined) {
	if (!dateStr) return "-";
	const d = new Date(dateStr);
	if (Number.isNaN(d.getTime())) return "-";
	return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function DashboardPage() {
	const [searchParams, setSearchParams] = useSearchParams();
	const [tasks, setTasks] = useState<Task[]>([]);
	const [loading, setLoading] = useState(true);
	const [message, setMessage] = useState("");
	const [filter, setFilter] = useState<Filter>("all");
	const [completingId, setCompletingId] = useState<string | null>(null);
	const [showAddTask, setShowAddTask] = useState(() => searchParams.get("add") === "1");
	const [editing, setEditing] = useState<Task | null>(null);
	const [deleting, setDeleting] = useState<Task | null>(null);
	const [deleteBusy, setDeleteBusy] = useState(false);

	const load = useCallback(async () => {
		setLoading(true);
		setMessage("");
		try {
			const res = await api.get<Paginated<Task>>("/task", { per_page: 200, page: 1 });
			setTasks((res.data as Paginated<Task> | undefined)?.data ?? []);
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
		if (searchParams.get("add") === "1") {
			setShowAddTask(true);
			setSearchParams({}, { replace: true });
		}
	}, [searchParams, setSearchParams]);

	useEffect(() => {
		document.body.style.overflow = showAddTask || !!editing || !!deleting ? "hidden" : "";
		return () => {
			document.body.style.overflow = "";
		};
	}, [showAddTask, editing, deleting]);

	const stats = useMemo(() => {
		const total = tasks.length;
		const low = tasks.filter((t) => t.priority === "low").length;
		const medium = tasks.filter((t) => t.priority === "medium").length;
		const high = tasks.filter((t) => t.priority === "high").length;
		return { total, low, medium, high };
	}, [tasks]);

	const filtered = useMemo(() => {
		return tasks.filter((t) => {
			if (filter === "all") return true;
			if (filter === "today") return isToday(t.due_date);
			if (filter === "week") return isThisWeek(t.due_date);
			return t.priority === filter;
		});
	}, [tasks, filter]);

	const filters: { key: Filter; label: string }[] = [
		{ key: "all", label: "All" },
		{ key: "today", label: "Today" },
		{ key: "week", label: "Week" },
		{ key: "high", label: "High" },
		{ key: "medium", label: "Medium" },
		{ key: "low", label: "Low" },
	];

	const priorityBadge = (p: Task["priority"]) =>
		p === "high" ? "to-badge-high" : p === "medium" ? "to-badge-medium" : "to-badge-low";

	const markComplete = async (task: Task) => {
		if (task.status) return;
		setCompletingId(task.id);
		setMessage("");
		try {
			await api.put(`/task/${task.id}`, { status: true });
			await load();
		} catch (error) {
			setMessage(getApiErrorMessage(error));
		} finally {
			setCompletingId(null);
		}
	};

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

	const closeAddTask = () => {
		setShowAddTask(false);
		if (searchParams.get("add") === "1") setSearchParams({}, { replace: true });
	};

	const handleAddTaskSuccess = () => {
		closeAddTask();
		void load();
	};

	const dateStyle: CSSProperties = { color: "#858585", fontSize: 12, minWidth: 110 };

	return (
		<div className="container-fluid p-3 task-overview-page">
			{message ? <div className="alert alert-danger py-2">{message}</div> : null}

			<div className="row g-4">
				<div className="col-lg-8">
					<div className="d-flex justify-content-between align-items-center gap-3 flex-wrap mb-4">
						<div>
							<h2 className="to-title mb-1">
								<i className="bi bi-house-door to-icon-purple me-2" />
								Task Overview
							</h2>
							<div className="to-subtitle ms-4 ps-2">Manage your tasks efficiently</div>
						</div>
						<button type="button" className="btn to-add-btn" onClick={() => setShowAddTask(true)}>
							<i className="bi bi-plus-lg me-1" />
							Add New Task
						</button>
					</div>

					<div className="row g-3 mb-4">
						<div className="col-6 col-xl-3">
							<div className="to-card to-summary">
								<div className="to-summary-icon tone-purple"><i className="bi bi-house-door" /></div>
								<div>
									<div className="to-summary-num tone-purple-text">{stats.total}</div>
									<div className="to-summary-label fs-sm">Total Tasks</div>
								</div>
							</div>
						</div>
						<div className="col-6 col-xl-3">
							<div className="to-card to-summary">
								<div className="to-summary-icon tone-green"><i className="bi bi-fire" /></div>
								<div>
									<div className="to-summary-num tone-green-text">{stats.low}</div>
									<div className="to-summary-label fs-sm">Low Priority</div>
								</div>
							</div>
						</div>
						<div className="col-6 col-xl-3">
							<div className="to-card to-summary">
								<div className="to-summary-icon tone-orange"><i className="bi bi-fire" /></div>
								<div>
									<div className="to-summary-num tone-orange-text">{stats.medium}</div>
									<div className="to-summary-label">Medium Priority</div>
								</div>
							</div>
						</div>
						<div className="col-6 col-xl-3">
							<div className="to-card to-summary">
								<div className="to-summary-icon tone-red"><i className="bi bi-fire" /></div>
								<div>
									<div className="to-summary-num tone-red-text">{stats.high}</div>
									<div className="to-summary-label">High Priority</div>
								</div>
							</div>
						</div>
					</div>

					<div className="to-card p-3 mb-4">
						<div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
							<div className="fw-semibold" style={{ fontSize: 17, color: "#29313b" }}>
								<i className="bi bi-funnel to-icon-purple me-2" />
								All Tasks
							</div>
							<div className="d-flex gap-1 flex-wrap">
								{filters.map((f) => (
									<button key={f.key} type="button" className={`to-filter-btn ${filter === f.key ? "active" : ""}`} onClick={() => setFilter(f.key)}>
										{f.label}
									</button>
								))}
							</div>
						</div>
					</div>

					<div className="d-flex flex-column gap-3">
						{loading ? (
							<div className="to-card p-4 text-center text-muted">Loading...</div>
						) : filtered.length === 0 ? (
							<div className="to-card p-4 text-center text-muted">No tasks found.</div>
						) : (
							filtered.map((t) => (
								<div className="to-card p-4" key={t.id} style={{ borderLeft: "4px solid #f4e8fc" }}>
									<div className="d-flex justify-content-between gap-3">
										<div className="d-flex gap-3 align-items-start">
											<button
												type="button"
												className="to-complete-btn mt-1 flex-shrink-0"
												onClick={() => void markComplete(t)}
												disabled={t.status || completingId === t.id}
												aria-label={t.status ? "Task completed" : "Mark task as complete"}
												title={t.status ? "Completed" : "Mark as complete"}
												style={{ width: 28, height: 28, borderRadius: "50%", border: t.status ? "none" : "2px solid #b14bd9", background: t.status ? "#12ad62" : "#fff", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", padding: 0 }}
											>
												<i className="bi bi-check-lg" style={{ fontSize: 14, lineHeight: 1, color: t.status ? "#fff" : "#000" }} />
											</button>
											<div>
												<div className="d-flex align-items-center gap-2 flex-wrap">
													<span className="fw-semibold" style={{ fontSize: 17, color: t.status ? "#777" : "#29313b", textDecoration: t.status ? "line-through" : "none" }}>
														{t.title}
													</span>
													<span className={`badge rounded-pill ${priorityBadge(t.priority)}`} style={{ fontSize: 11 }}>
														{t.priority.charAt(0).toUpperCase() + t.priority.slice(1)}
													</span>
												</div>
												<div className="mt-2" style={{ color: "#777", fontSize: 13 }}>
													{t.description || "-"}
												</div>
											</div>
										</div>

										<div className="d-flex flex-column align-items-end" style={{ minWidth: 130 }}>
											<div className="dropdown">
												<button className="btn p-0 border-0 bg-transparent" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Task actions" style={{ color: "#858585", fontSize: 19, lineHeight: 1 }}>
													<i className="bi bi-three-dots-vertical" />
												</button>
												<ul className="dropdown-menu dropdown-menu-end border-0 shadow rounded-4 p-1" style={{ minWidth: 170 }}>
													<li>
														<button className="dropdown-item rounded-3 py-2" type="button" onClick={() => setEditing(t)} style={{ fontSize: 13 }}>
															<i className="bi bi-pencil me-2" style={{ color: "#9154ad" }} />Edit Task
														</button>
													</li>
													<li>
														<button className="dropdown-item rounded-3 py-2" type="button" onClick={() => setDeleting(t)} style={{ fontSize: 13 }}>
															<i className="bi bi-trash me-2" style={{ color: "#d9534f" }} />Delete Task
														</button>
													</li>
												</ul>
											</div>
											<div className="mt-2 text-end" style={dateStyle}>
												<div><i className="bi bi-calendar3 me-1" />{fmtShort(t.due_date)}</div>
												<div className="mt-1"><i className="bi bi-clock-history me-1" />Created {fmtShort(t.createdAt)}</div>
											</div>
										</div>
									</div>
								</div>
							))
						)}

						<button type="button" className="to-card w-100 d-flex align-items-center justify-content-center gap-2" onClick={() => setShowAddTask(true)} style={{ minHeight: 50, border: "2px dashed #e5dfeb", background: "#faf9fc", color: "#68616f", fontWeight: 600 }}>
							<i className="bi bi-plus-lg to-icon-purple" />
							Add New Task
						</button>
					</div>
				</div>

				<div className="col-lg-4">
					<TaskStatisticsCard tasks={tasks} loading={loading} />
					<RecentActivityCard tasks={tasks} loading={loading} />
				</div>
			</div>

			{showAddTask ? (
				<div className="modal fade show d-flex align-items-center justify-content-center overflow-y-auto" tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="add-task-modal-title" onMouseDown={(e) => { if (e.target === e.currentTarget) closeAddTask(); }} style={{ backgroundColor: "rgba(0, 0, 0, 0.45)" }}>
					<div className="modal-dialog modal-dialog-centered w-100 mx-3 mx-sm-auto my-auto">
						<div className="modal-content to-card">
							<div className="modal-header p-2">
								<h5 className="modal-title fs-6 mb-0" id="add-task-modal-title">
									<i className="bi bi-plus-lg to-icon-purple me-2" />
									Add New Task
								</h5>
								<button type="button" className="btn-close" aria-label="Close" onClick={closeAddTask} />
							</div>
							<div className="modal-body p-3">
								<AddTaskForm onSuccess={handleAddTaskSuccess} />
							</div>
						</div>
					</div>
				</div>
			) : null}

			{editing ? (
				<div className="modal fade show d-flex align-items-center justify-content-center overflow-y-auto" tabIndex={-1} role="dialog" aria-modal="true" style={{ backgroundColor: "rgba(0,0,0,.45)" }} onMouseDown={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
					<div className="modal-dialog modal-dialog-centered w-100 mx-3 mx-sm-auto my-auto">
						<div className="modal-content border-0 rounded-4 shadow">
							<div className="modal-header">
								<h5 className="modal-title">Edit Task</h5>
								<button type="button" className="btn-close" aria-label="Close" onClick={() => setEditing(null)} />
							</div>
							<div className="modal-body">
								<AddTaskForm mode="update" taskId={editing.id} initialValues={editing} onSuccess={() => { setEditing(null); void load(); }} />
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
