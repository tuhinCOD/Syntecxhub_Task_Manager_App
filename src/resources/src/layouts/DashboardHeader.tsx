import { useEffect, useState, type FormEvent, type MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
	getAuthUser,
	getCurrentUser,
	logout,
	syncUser,
	updateProfile,
} from "@/lib/auth";

export default function DashboardHeader() {
	const navigate = useNavigate();
	const [user, setUser] = useState(getAuthUser());
	const [showProfile, setShowProfile] = useState(false);
	const [name, setName] = useState("");
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");

	useEffect(() => {
		const sync = (u: typeof user) => {
			setUser(u);
			setName(u?.name ?? "");
		};
		sync(getAuthUser());
		getCurrentUser().then((u) => {
			if (u) {
				syncUser(u);
				sync(u);
			}
		});
	}, []);

	const openProfile = (e: MouseEvent) => {
		e.preventDefault();
		setName(user?.name ?? "");
		setError("");
		setSuccess("");
		setShowProfile(true);
	};

	const handleLogout = async () => {
		await logout();
		navigate("/login");
	};

	const handleSave = async (e: FormEvent) => {
		e.preventDefault();
		const trimmed = name.trim();
		if (trimmed.length < 2) {
			setError("Name must be at least 2 characters.");
			return;
		}
		setSaving(true);
		setError("");
		setSuccess("");
		try {
			await updateProfile({ name: trimmed });
			setSuccess("Profile updated.");
			setTimeout(() => setShowProfile(false), 500);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to update profile");
		} finally {
			setSaving(false);
		}
	};

	return (
		<>
			<header className="topbar">
				<nav className="navbar navbar-light p-0 shadow-sm border-bottom bg-light">
					<button
						type="button"
						className="btn btn-light rounded-0 shadow-none m-0 h-100"
						data-push="push"
					>
						<i className="bi bi-list pe-none" />
					</button>
					<ul className="list-inline ms-sm-auto ms-md-auto mx-md-0 m-0">
						<li className="list-inline-item dropdown m-0">
							<a
								className="nav-link dropdown-toggle px-3 py-2"
								href="#"
								id="navbarDropdown"
								role="button"
								data-bs-toggle="dropdown"
								aria-haspopup="true"
								aria-expanded="false"
							>
								<i className="bi bi-person-circle fs-5" />
							</a>
							<div
								className="dropdown-menu dropdown-menu-end me-2 py-0 fz-1"
								aria-labelledby="navbarDropdown"
							>
								<button
									type="button"
									className="dropdown-item d-flex align-items-center ps-0 py-1"
									onClick={openProfile}
								>
									<div className="menu-icon d-flex justify-content-center w-25">
										<i className="bi bi-person" />
									</div>
									<div className="ps-2">Profile</div>
								</button>
								<Link className="dropdown-item d-flex align-items-center ps-0 py-1" to="/resetpass">
									<div className="menu-icon d-flex justify-content-center w-25">
										<i className="bi bi-pencil-square" />
									</div>
									<div className="ps-2">Reset Password</div>
								</Link>
								<div className="dropdown-divider my-0" />
								<button
									type="button"
									className="dropdown-item d-flex align-items-center ps-0 py-1"
									onClick={handleLogout}
								>
									<div className="menu-icon d-flex justify-content-center w-25">
										<i className="bi bi-power" />
									</div>
									<div className="ps-2">Logout</div>
								</button>
							</div>
						</li>
					</ul>
				</nav>
			</header>

			{showProfile && (
				<div
					className="modal fade show d-flex align-items-center justify-content-center overflow-y-auto"
					style={{ backgroundColor: "rgba(15, 23, 42, 0.35)", display: "flex" }}
					role="dialog"
					aria-modal="true"
					aria-label="Profile"
					onClick={() => !saving && setShowProfile(false)}
				>
					<div
						className="modal-dialog modal-dialog-centered w-100 mx-3 mx-sm-auto my-auto"
						onClick={(e) => e.stopPropagation()}
					>
						<div className="modal-content border-0 shadow-lg rounded-4">
							<div className="modal-header border-0 pb-0">
								<div>
									<h5 className="modal-title fw-semibold text-dark">My Profile</h5>
									<p className="text-secondary small mb-0">Update your account details.</p>
								</div>
								<button
									type="button"
									className="btn-close"
									aria-label="Close"
									onClick={() => !saving && setShowProfile(false)}
								/>
							</div>
							<form onSubmit={handleSave}>
								<div className="modal-body">
									{error && <div className="alert alert-danger py-2 small">{error}</div>}
									{success && <div className="alert alert-success py-2 small">{success}</div>}
									<div className="mb-3">
										<label className="form-label fw-semibold text-secondary small">Name</label>
										<input
											type="text"
											className="form-control"
											value={name}
											onChange={(e) => setName(e.target.value)}
											maxLength={100}
											required
										/>
									</div>
									<div className="mb-1">
										<label className="form-label fw-semibold text-secondary small">Email</label>
										<input
											type="email"
											className="form-control bg-light text-secondary"
											value={user?.email ?? ""}
											disabled
											readOnly
										/>
										<div className="form-text">Email cannot be changed here.</div>
									</div>
								</div>
								<div className="modal-footer border-0 pt-0">
									<button
										type="button"
										className="btn btn-light border"
										onClick={() => setShowProfile(false)}
										disabled={saving}
									>
										Cancel
									</button>
									<button type="submit" className="btn btn-primary" disabled={saving}>
										{saving ? "Saving..." : "Save Changes"}
									</button>
								</div>
							</form>
						</div>
					</div>
				</div>
			)}
		</>
	);
}
