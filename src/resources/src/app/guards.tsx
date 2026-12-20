import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { getCurrentUser, getErrorMessage, syncUser } from "@/lib/auth";

export function RequireAuth({ children }: { children: ReactNode }) {
	const [status, setStatus] = useState<"loading" | "authed" | "guest">("loading");
	const location = useLocation();

	useEffect(() => {
		let active = true;
		getCurrentUser()
			.then((user) => {
				if (!active) return;
				syncUser(user);
				setStatus(user ? "authed" : "guest");
			})
			.catch(() => {
				if (active) setStatus("guest");
			});
		return () => {
			active = false;
		};
	}, []);

	if (status === "loading") return <div className="p-4 text-center">Loading...</div>;
	if (status === "guest") {
		return <Navigate to="/login" replace state={{ from: location.pathname }} />;
	}
	return <>{children}</>;
}

export function RequireGuest({ children }: { children: ReactNode }) {
	const [status, setStatus] = useState<"loading" | "authed" | "guest">("loading");

	useEffect(() => {
		let active = true;
		getCurrentUser()
			.then((user) => {
				if (!active) return;
				syncUser(user);
				setStatus(user ? "authed" : "guest");
			})
			.catch((err) => {
				if (!active) return;
				// if backend unreachable just allow guest view
				console.error(getErrorMessage(err));
				setStatus("guest");
			});
		return () => {
			active = false;
		};
	}, []);

	if (status === "loading") return <div className="p-4 text-center">Loading...</div>;
	if (status === "authed") return <Navigate to="/dashboard" replace />;
	return <>{children}</>;
}
