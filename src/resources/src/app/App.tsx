import { Navigate, Route, Routes } from "react-router-dom";
import { RequireAuth, RequireGuest } from "@/app/guards";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import NotFoundPage from "@/pages/404-page/NotFoundPage";
import ForgetOtpPage from "@/pages/auth/ForgetOtpPage";
import ForgetPage from "@/pages/auth/ForgetPage";
import ForgetPassPage from "@/pages/auth/ForgetPassPage";
import LoginPage from "@/pages/auth/LoginPage";
import ResetPassPage from "@/pages/auth/ResetPassPage";
import SignupPage from "@/pages/auth/SignupPage";
import VerificationPage from "@/pages/auth/VerificationPage";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import CompletedTaskPage from "@/pages/task/CompletedTaskPage";
import PendingTaskPage from "@/pages/task/PendingTaskPage";

export default function App() {
	return (
		<Routes>
			<Route element={<AuthLayout />}>
				<Route index element={<Navigate to="/login" replace />} />
				<Route
					path="/login"
					element={
						<RequireGuest>
							<LoginPage />
						</RequireGuest>
					}
				/>
				<Route
					path="/signup"
					element={
						<RequireGuest>
							<SignupPage />
						</RequireGuest>
					}
				/>
				<Route path="/forget" element={<ForgetPage />} />
				<Route path="/forgetotp" element={<ForgetOtpPage />} />
				<Route path="/reset-password" element={<ForgetPassPage />} />
				<Route path="/verification" element={<VerificationPage />} />
				<Route
					path="/resetpass"
					element={
						<RequireAuth>
							<ResetPassPage />
						</RequireAuth>
					}
				/>
			</Route>

			<Route
				element={
					<RequireAuth>
						<DashboardLayout />
					</RequireAuth>
				}
			>
				<Route path="/dashboard" element={<DashboardPage />} />
				<Route path="/tasks" element={<PendingTaskPage />} />
				<Route path="/tasks/completed" element={<CompletedTaskPage />} />
				<Route
					path="/dashlayout"
					element={<Navigate to="/dashboard" replace />}
				/>
			</Route>

			<Route path="*" element={<NotFoundPage />} />
		</Routes>
	);
}
