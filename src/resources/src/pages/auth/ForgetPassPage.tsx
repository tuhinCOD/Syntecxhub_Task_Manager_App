import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { getErrorMessage, resetPasswordByToken, type ApiError } from "@/lib/auth";

export default function ForgetPassPage() {
	const navigate = useNavigate();
	const [params] = useSearchParams();
	const [email] = useState(params.get("email") || "");
	const token = params.get("token") || "";
	const [password, setPassword] = useState("");
	const [passwordConfirmation, setPasswordConfirmation] = useState("");
	const [message, setMessage] = useState("");
	const [errors, setErrors] = useState<Record<string, string[]>>({});
	const [processing, setProcessing] = useState(false);

	const onSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setMessage("");
		setErrors({});
		setProcessing(true);
		try {
			const msg = await resetPasswordByToken({
				email,
				token,
				password,
				password_confirmation: passwordConfirmation,
			});
			setMessage(msg);
			setTimeout(() => navigate("/login"), 1500);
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
					<a className="navbar-brand" href="#">Password Forget Form</a>
				</div>
			</nav>
			<main className="login-form">
				<div className="container">
					<div className="row justify-content-center">
						<div className="col-md-8">
							<div className="card">
								<div className="card-header">Reset Your Password</div>
								<div className="card-body">
									<form id="newForgetForm" onSubmit={onSubmit}>
										<div className="form-group row">
											<input type="hidden" name="email" value={email} readOnly />
											<label htmlFor="password" className="col-md-4 col-form-label text-md-right">New Password</label>
											<div className="col-md-6">
												<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} id="password" className="form-control" name="password" placeholder="New Password" required autoFocus />
												<small className="text-danger">{errors.password?.[0]}</small>
											</div>
											<label htmlFor="password_confirmation" className="col-md-4 col-form-label text-md-right mt-3">Re-type Password</label>
											<div className="col-md-6">
												<input type="password" value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)} id="password_confirmation" className="form-control mt-3" name="password_confirmation" placeholder="Confirm Password" required />
												<small className="text-danger">{errors.password_confirmation?.[0]}</small>
											</div>
										</div>
										<div className="col-md-6 offset-md-4 mt-3">
											<button type="submit" id="resetBtn" className="btn btn-primary" disabled={processing}>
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
