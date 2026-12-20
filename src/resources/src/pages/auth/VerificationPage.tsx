import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { getErrorMessage, verifyEmail, type ApiError } from "@/lib/auth";

export default function VerificationPage() {
	const navigate = useNavigate();
	const [params] = useSearchParams();
	const [email] = useState(params.get("email") || "");
	const [otp, setOtp] = useState("");
	const [message, setMessage] = useState("");
	const [errors, setErrors] = useState<Record<string, string[]>>({});
	const [processing, setProcessing] = useState(false);

	const onSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setMessage("");
		setErrors({});
		setProcessing(true);
		try {
			const msg = await verifyEmail({ email, token: otp });
			setMessage(msg);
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
					<a className="navbar-brand" href="#">Verification Account</a>
				</div>
			</nav>
			<main className="login-form">
				<div className="cotainer">
					<div className="row justify-content-center">
						<div className="col-md-8">
							<div className="card">
								<div className="card-header">Verification Account</div>
								<div className="card-body">
									<form id="varifyForm" onSubmit={onSubmit}>
										<div className="form-group row">
											<input type="hidden" name="email" value={email} readOnly />
											<label htmlFor="otp" className="col-md-4 col-form-label text-md-right">OTP Code</label>
											<div className="col-md-6">
												<input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} id="otp" className="form-control" name="otp" required autoFocus />
												<small className="text-danger">{errors.token?.[0]}</small>
											</div>
										</div>
										<div className="col-md-6 offset-md-4 mt-3">
											<button className="btn btn-primary" type="submit" name="verify" disabled={processing}>
												{processing ? "Verifying..." : "Verify"}
											</button>
										</div>
										<div id="ajaxError" style={{ color: "red", marginTop: 10 }}>{message}</div>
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
