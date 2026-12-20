import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "@/assets/custom/project1.css";
import { getErrorMessage, register, type ApiError } from "@/lib/auth";

export default function SignupPage() {
	const navigate = useNavigate();
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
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
			const msg = await register({
				name,
				email,
				password,
				password_confirmation: passwordConfirmation,
			});
			setMessage(msg);
			setTimeout(() => {
				navigate(`/verification?email=${encodeURIComponent(email)}`);
			}, 1500);
		} catch (error) {
			const err = error as ApiError;
			setMessage(getErrorMessage(error));
			setErrors(err.errors || {});
		} finally {
			setProcessing(false);
		}
	};

	return (
		<div className="container-box">
			<div className="form-box">
				<h1 id="title">Sign Up</h1>
				<form onSubmit={onSubmit}>
					<div id="input-group">
						<div className="input-field">
							<i className="bi bi-person-fill" />
							<input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} name="name" />
							<div className="error">{errors.name?.[0]}</div>
						</div>
						<div className="input-field">
							<i className="bi bi-envelope-fill" />
							<input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} name="email" />
							<div className="error">{errors.email?.[0]}</div>
						</div>
						<div className="input-field">
							<i className="bi bi-lock-fill" />
							<input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} name="password" />
							<div className="error">{errors.password?.[0]}</div>
						</div>
						<div className="input-field">
							<i className="bi bi-lock-fill" />
							<input
								type="password"
								placeholder="Confirm Password"
								value={passwordConfirmation}
								onChange={(e) => setPasswordConfirmation(e.target.value)}
								name="password_confirmation"
							/>
							<div className="error">{errors.password_confirmation?.[0]}</div>
						</div>
						<p className="pt-3">
							Already have an account? <Link to="/login">Click Here!</Link>
						</p>
					</div>
					<div className="btn-field">
						<button type="submit" disabled={processing}>Sign Up</button>
					</div>
					<div id="ajaxError" className="pt-3" style={{ color: message ? "red" : "", textAlign: "center", marginTop: 10 }}>
						{processing ? "Processing..." : message}
					</div>
				</form>
			</div>
		</div>
	);
}
