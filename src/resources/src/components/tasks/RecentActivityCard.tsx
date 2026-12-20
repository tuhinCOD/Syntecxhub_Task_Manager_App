import type { TaskItem } from "./taskTypes";

type Props = {
	tasks: TaskItem[];
	loading?: boolean;
};

export default function RecentActivityCard({ tasks, loading }: Props) {
	const recent = [...tasks]
		.sort(
			(a, b) =>
				new Date(b.updatedAt || b.createdAt || 0).getTime() -
				new Date(a.updatedAt || a.createdAt || 0).getTime(),
		)
		.slice(0, 6);

	return (
		<div className="to-card p-4">
			<h5 className="fw-semibold mb-4" style={{ fontSize: 17, color: "#29313b" }}>
				<i className="bi bi-clock to-icon-purple me-2" />
				Recent Activity
			</h5>
			{loading ? (
				<div className="text-muted small">Loading...</div>
			) : recent.length === 0 ? (
				<div className="text-muted small">No recent activity.</div>
			) : (
				<div className="d-flex flex-column gap-3">
					{recent.map((t) => (
						<div className="d-flex justify-content-between align-items-center gap-2" key={t.id}>
							<div>
								<div className="fw-medium" style={{ fontSize: 13, color: "#29313b" }}>
									{t.title}
								</div>
								<div style={{ color: "#888", fontSize: 12, marginTop: 4 }}>
									{t.updatedAt || t.createdAt
										? new Date((t.updatedAt || t.createdAt) as string).toLocaleDateString()
										: "-"}
								</div>
							</div>
							<span className={t.status ? "to-badge-done" : "to-badge-progress"}>
								{t.status ? "Done" : "In Progress"}
							</span>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
