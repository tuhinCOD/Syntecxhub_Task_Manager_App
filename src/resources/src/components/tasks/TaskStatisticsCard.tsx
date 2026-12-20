import type { TaskItem } from "./taskTypes";
import { getTaskStats } from "./taskTypes";

type Props = {
	tasks: TaskItem[];
	loading?: boolean;
};

export default function TaskStatisticsCard({ tasks, loading }: Props) {
	const stats = getTaskStats(tasks);

	return (
		<div className="to-card p-4 mb-4">
			<h5 className="fw-semibold mb-4" style={{ fontSize: 17, color: "#29313b" }}>
				<i className="bi bi-graph-up-arrow to-icon-purple me-2" />
				Task Statistics
			</h5>
			<div className="row g-3">
				<div className="col-6">
					<div className="to-stat-box">
						<div className="to-stat-icon tone-purple">
							<i className="bi bi-circle" />
						</div>
						<div>
							<div className="to-stat-num tone-purple-text">{loading ? "-" : stats.total}</div>
							<div className="to-stat-label">Total Tasks</div>
						</div>
					</div>
				</div>
				<div className="col-6">
					<div className="to-stat-box">
						<div className="to-stat-icon tone-green">
							<i className="bi bi-check-circle" />
						</div>
						<div>
							<div className="to-stat-num tone-green-text">{loading ? "-" : stats.completed}</div>
							<div className="to-stat-label">Completed</div>
						</div>
					</div>
				</div>
				<div className="col-6">
					<div className="to-stat-box">
						<div className="to-stat-icon tone-purple">
							<i className="bi bi-hourglass-split" />
						</div>
						<div>
							<div className="to-stat-num tone-purple-text">{loading ? "-" : stats.pending}</div>
							<div className="to-stat-label">Pending</div>
						</div>
					</div>
				</div>
				<div className="col-6">
					<div className="to-stat-box">
						<div className="to-stat-icon tone-purple">
							<i className="bi bi-lightning" />
						</div>
						<div>
							<div className="to-stat-num tone-purple-text">{loading ? "-" : `${stats.rate}%`}</div>
							<div className="to-stat-label">Completion Rate</div>
						</div>
					</div>
				</div>
			</div>

			<div className="mt-4 pt-3 border-top">
				<div className="d-flex justify-content-between align-items-center mb-3">
					<div className="fw-semibold" style={{ fontSize: 13, color: "#29313b" }}>
						<span className="to-progress-dot" />
						Task Progress
					</div>
					<span className="to-progress-count">
						{loading ? "- / -" : `${stats.completed} / ${stats.total}`}
					</span>
				</div>
				<div
					className="progress to-progress"
					role="progressbar"
					aria-label="Task completion progress"
					aria-valuenow={stats.rate}
					aria-valuemin={0}
					aria-valuemax={100}
				>
					<div className="progress-bar" style={{ width: `${loading ? 0 : stats.rate}%` }} />
				</div>
			</div>
		</div>
	);
}
