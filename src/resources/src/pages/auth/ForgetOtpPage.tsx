import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import { getErrorMessage, verifyResetOtp, type ApiError } from "@/lib/auth";

export default function ForgetOtpPage() {
	const [params] = useSearchParams();
	const [otp, setOtp] = useState("");
	const [email] = useState(params.get("email") || "");
	const [message, setMessage] = useState("");
	const [errors, setErrors] = useState<Record<string, string[]>>({});
	const [resetUrl, setResetUrl] = useState("");
	const [submitting, setSubmitting] = useState(false);

	const onSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setMessage("");
		setErrors({});
		setResetUrl("");
		if (!otp) {
			setMessage("Please enter the code");
			return;
		}
		setSubmitting(true);
		try {
			const result = await verifyResetOtp({ email, token: otp });
			setMessage(result.message);
			setResetUrl(result.resetUrl);
		} catch (error) {
			const err = error as ApiError;
			setMessage(getErrorMessage(error));
			setErrors(err.errors || {});
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<>
			<nav className="navbar navbar-expand-lg navbar-light navbar-laravel">
				<div className="container">
					<a className="navbar-brand" href="#">Reset Password Verification</a>
				</div>
			</nav>
			<main className="login-form">
				<div className="cotainer">
					<div className="row justify-content-center">
						<div className="col-md-8">
							<div className="card">
								<div className="card-header">Reset Password Verification</div>
								<div className="card-body">
									<form id="forgetOtpForm" onSubmit={onSubmit}>
										<div className="form-group row">
											<input type="hidden" name="email" value={email} readOnly />
											<label htmlFor="otp" className="col-md-4 col-form-label text-md-right">OTP Code</label>
											<div className="col-md-6">
												<input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} id="otp" className="form-control" name="otp" placeholder="Enter OTP" required autoFocus />
												<small className="text-danger">{errors.token?.[0]}</small>
											</div>
										</div>
										<div className="col-md-6 offset-md-4 mt-3">
											<button className="btn btn-primary" type="submit" name="verify" disabled={submitting}>
												{submitting ? "Verifying..." : "Verify"}
											</button>
										</div>
										<div id="ajaxError" style={{ color: "green", marginTop: 10 }}>{message}</div>
										{resetUrl ? (
											<div className="mt-3">
												<p>Click the link below to reset your password:</p>
												<a href={resetUrl} className="btn btn-link">Reset Password</a>
											</div>
										) : null}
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
