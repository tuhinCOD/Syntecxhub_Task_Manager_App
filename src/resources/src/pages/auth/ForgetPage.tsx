import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { forgotPassword, getErrorMessage, type ApiError } from "@/lib/auth";

export default function ForgetPage() {
	const navigate = useNavigate();
	const [email, setEmail] = useState("");
	const [message, setMessage] = useState("");
	const [errors, setErrors] = useState<Record<string, string[]>>({});
	const [processing, setProcessing] = useState(false);

	const onSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setMessage("");
		setErrors({});
		setProcessing(true);
		try {
			await forgotPassword({ email });
			navigate(`/forgetotp?email=${encodeURIComponent(email)}`);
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
					<a className="navbar-brand" href="#">User Password Recover</a>
				</div>
			</nav>
			<main className="login-form">
				<div className="cotainer">
					<div className="row justify-content-center">
						<div className="col-md-8">
							<div className="card">
								<div className="card-header">Password Recover</div>
								<div className="card-body">
									<form id="forgetForm" onSubmit={onSubmit}>
										<div className="form-group row">
											<label htmlFor="email_address" className="col-md-4 col-form-label text-md-right">E-Mail Address</label>
											<div className="col-md-6">
												<input type="text" value={email} onChange={(e) => setEmail(e.target.value)} id="email_address" className="form-control" name="email" required />
												<small className="error text-danger">{errors.email?.[0]}</small>
												<p className="mt-2">I have an account <Link to="/login"><b>click here</b></Link></p>
											</div>
										</div>
										<div className="col-md-6 offset-md-4">
											<button type="submit" className="btn btn-primary" disabled={processing}>
												{processing ? "Processing..." : "Recover"}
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
