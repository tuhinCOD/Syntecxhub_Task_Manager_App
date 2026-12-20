import { Link } from "react-router-dom";

export default function DashboardSidebar() {
	return (
		<div className="sidebar bg-dark-black">
			<div className="topbar text-center border-bottom border-primary bg-dark-black">
				<div className="logo-lg">
					<a href="#" className="nav-link text-light fs-6 px-3 py-2">
						<h5 className="m-0">
							<b>T</b>ask <b>M</b>anager
						</h5>
					</a>
				</div>
				<div className="logo-sm">
					<a href="#" className="nav-link text-light fs-6 px-auto py-2">
						<h5 className="m-0">
							<b>TM</b>
						</h5>
					</a>
				</div>
			</div>
			<div className="accordion" id="accordion">
				<ul className="list-unstyled">
					<li className="active">
						<Link
							to="/dashboard"
							role="button"
							className="nav-link d-flex align-items-center ps-0 py-0 pe-md-0 collapsed text-light"
						>
							<div className="sidemenu-icon">
								<i className="bi bi-speedometer2" />
							</div>
							<div className="position-relative d-flex align-items-center flex-grow-1">
								<div className="plus text-capitalize position-absolute">
									<span>Dashboard</span>
								</div>
							</div>
						</Link>
					</li>
					<li>
						<Link
							to="/tasks"
							role="button"
							className="nav-link d-flex align-items-center ps-0 py-0 pe-md-0 collapsed text-light"
						>
							<div className="sidemenu-icon">
								<i className="bi bi-clipboard2-check" />
							</div>
							<div className="position-relative d-flex align-items-center flex-grow-1">
								<div className="plus text-capitalize position-absolute">
									<span>Pending Tasks</span>
								</div>
							</div>
						</Link>
					</li>
					<li>
						<Link
							to="/tasks/completed"
							role="button"
							className="nav-link d-flex align-items-center ps-0 py-0 pe-md-0 collapsed text-light"
						>
							<div className="sidemenu-icon">
								<i className="bi bi-clipboard2-check-fill" />
							</div>
							<div className="position-relative d-flex align-items-center flex-grow-1">
								<div className="plus text-capitalize position-absolute">
									<span>Completed Tasks</span>
								</div>
							</div>
						</Link>
					</li>
				</ul>
			</div>
		</div>
	);
}
