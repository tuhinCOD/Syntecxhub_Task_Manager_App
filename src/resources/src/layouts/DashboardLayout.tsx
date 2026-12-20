import { useEffect } from "react";
import { Outlet } from "react-router-dom";

import "@/assets/custom/style.scss";
import { initDashboard } from "@/assets/custom/custom.js";

import DashboardFooter from "./DashboardFooter";
import DashboardHeader from "./DashboardHeader";
import DashboardSidebar from "./DashboardSidebar";

export default function DashboardLayout() {
	useEffect(() => {
		initDashboard();
	}, []);

	return (
		<div className="content-block d-flex" data-name="layout">
			<DashboardSidebar />
			<div className="mainbody">
				<DashboardHeader />
				<div className="content">
					<Outlet />
				</div>
				<DashboardFooter />
			</div>
		</div>
	);
}
