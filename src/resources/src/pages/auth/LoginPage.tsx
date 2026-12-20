import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import "@/assets/custom/project1.css";
import { getErrorMessage, login, type ApiError } from "@/lib/auth";

export default function LoginPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [message, setMessage] = useState("");
	const [errors, setErrors] = useState<Record<string, string[]>>({});
	const [processing, setProcessing] = useState(false);

	const onSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setMessage("");
		setErrors({});
		setProcessing(true);
		try {
			const msg = await login({ email, password });
			setMessage(msg);
			const from = (location.state as { from?: string } | null)?.from;
			setTimeout(() => navigate(from || "/dashboard"), 800);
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
				<h1 id="title">Log In</h1>
				<form id="loginForm" onSubmit={onSubmit}>
					<div id="input-group">
						<div className="input-field">
							<i className="bi bi-envelope-fill" />
							<input
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								name="email"
								type="text"
								placeholder="Email"
							/>
							<div className="error">{errors.email?.[0]}</div>
						</div>
						<div className="input-field">
							<i className="bi bi-lock-fill" />
							<input
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								name="password"
								type="password"
								placeholder="password"
							/>
							<div className="error">{errors.password?.[0]}</div>
						</div>
						<p>
							<Link to="/forget">Forget Password?</Link>
						</p>
						<p>
							Create a new account <Link to="/signup">Click Here!</Link>
						</p>
					</div>
					<div className="btn-field">
						<button id="loginBtn" type="submit" disabled={processing}>
							{processing ? "Processing..." : "Login"}
						</button>
					</div>
					<div id="ajaxError" style={{ color: "red", textAlign: "center", marginTop: 10 }}>
						{message}
					</div>
				</form>
			</div>
		</div>
	);
}
