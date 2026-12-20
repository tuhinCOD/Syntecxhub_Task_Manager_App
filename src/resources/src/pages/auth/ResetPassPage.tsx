import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { getErrorMessage, resetPassword, type ApiError } from "@/lib/auth";

export default function ResetPassPage() {
	const navigate = useNavigate();
	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [message, setMessage] = useState("");
	const [errors, setErrors] = useState<Record<string, string[]>>({});
	const [processing, setProcessing] = useState(false);

	const onSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setMessage("");
		setErrors({});
		setProcessing(true);
		try {
			const result = await resetPassword({
				current_password: currentPassword,
				password: newPassword,
				password_confirmation: confirmPassword,
			});
			setMessage(result);
			navigate("/login");
		} catch (error) {
			const err = error as ApiError;
			setMessage(getErrorMessage(error));
			setErrors(err.errors || {});
		} finally {
			setProcessing(false);
		}
	};

	return (
		<>
			<nav className="navbar navbar-expand-lg navbar-light navbar-laravel">
				<div className="container">
					<a className="navbar-brand" href="#">Password Reset Form</a>
				</div>
			</nav>
			<main className="login-form">
				<div className="container">
					<div className="row justify-content-center">
						<div className="col-md-8">
							<div className="card">
								<div className="card-header">Reset Your Password</div>
								<div className="card-body">
									<form id="resetForm" onSubmit={onSubmit}>
										<div className="form-group row">
											<label htmlFor="current_password" className="col-md-4 col-form-label text-md-right">Old Password</label>
											<div className="col-md-6">
												<input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} id="current_password" className="form-control" name="current_password" placeholder="Current Password" />
												<small className="text-danger">{errors.current_password?.[0]}</small>
											</div>
											<label htmlFor="new_password" className="col-md-4 col-form-label text-md-right mt-4">New Password</label>
											<div className="col-md-6">
												<input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} id="new_password" className="form-control mt-4" name="new_password" placeholder="New Password" />
												<small className="text-danger">{errors.password?.[0]}</small>
											</div>
											<label htmlFor="pass" className="col-md-4 col-form-label text-md-right mt-4">Re-type Password</label>
											<div className="col-md-6">
												<input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="form-control mt-4" id="pass" name="new_password_confirmation" placeholder="Confirm Password" />
												<small className="text-danger">{errors.password_confirmation?.[0]}</small>
											</div>
										</div>
										<div className="col-md-6 offset-md-4 mt-2">
											<button type="submit" className="btn btn-primary" disabled={processing}>
												{processing ? "Processing..." : "Reset"}
											</button>
										</div>
										<div id="ajaxError" className="mt-2 text-danger">{message}</div>
									</form>
								</div>
							</div>
						</div>
					</div>
				</div>
			</main>
		</>
	);
}
