/* dont modify built in functionality */
export function initDashboard() {
	const push = document.querySelector("[data-push='push']");
	const sidebar = document.querySelector(".sidebar");
	const mainbody = document.querySelector(".mainbody");
	if (!push || !sidebar || !mainbody) return;
	if (push.dataset.bound === "1") return;
	push.dataset.bound = "1";

	/* leftbar toggling */
	push.addEventListener("click", () => {
		sidebar.classList.toggle("off");
		mainbody.classList.toggle("off");
		if (screen.width >= 768 && screen.width < 970) {
			const expanded = sidebar.classList.contains("off");
			document.querySelectorAll(".sidetoggle").forEach((st) => {
				st.classList.toggle("on", expanded);
				st.children[0]?.classList.toggle("plus", expanded);
			});
			const logoSm = document.querySelector(".logo-sm");
			const logoLg = document.querySelector(".logo-lg");
			if (logoSm instanceof HTMLElement) logoSm.style.display = expanded ? "none" : "block";
			if (logoLg instanceof HTMLElement) logoLg.style.display = expanded ? "block" : "none";
		}
	});

	/* reset the layout */
	if (screen.width < 768 || (screen.width >= 768 && screen.width < 970)) {
		document.querySelectorAll(".sidetoggle").forEach((col) => {
			col.children[0]?.classList.remove("plus");
			const logoLg = document.querySelector(".logo-lg");
			const logoSm = document.querySelector(".logo-sm");
			if (logoLg instanceof HTMLElement) logoLg.style.display = "none";
			if (logoSm instanceof HTMLElement) logoSm.style.display = "block";
		});
	}

	window.addEventListener("click", (e) => {
		const target = e.target;
		if (!(target instanceof Element)) return;
		if (screen.width < 768 || (screen.width >= 768 && screen.width < 970)) {
			if (
				target !== sidebar &&
				!target.closest(".sidebar .topbar") &&
				!target.closest("[data-bs-toggle='collapse']") &&
				!target.matches("[data-push='push']")
			) {
				sidebar.classList.remove("off");
				mainbody.classList.remove("off");
				sidebar.classList.remove("on");
				mainbody.classList.remove("on");

				document.querySelectorAll(".sidetoggle").forEach((st) => {
					st.classList.remove("on");
					st.children[0]?.classList.remove("plus");
				});
				document.querySelectorAll(".sidebar .collapse").forEach((col) => {
					col.classList.remove("show");
				});
				const logoLg = document.querySelector(".logo-lg");
				const logoSm = document.querySelector(".logo-sm");
				if (logoLg instanceof HTMLElement) logoLg.style.display = "none";
				if (logoSm instanceof HTMLElement) logoSm.style.display = "block";
			}
		}
	});

	/* caret animation and 768 to 970 range sidetoggle */
	const onoff = document.querySelectorAll("[data-show='onoff']");
	onoff.forEach((col) => {
		col.addEventListener("click", () => {
			if (screen.width >= 768 && screen.width < 970) {
				sidebar.classList.add("off");
				mainbody.classList.add("off");
				document.querySelectorAll(".sidetoggle").forEach((st) => {
					st.classList.add("on");
				});
			}
		});
	});

	/* for header anchor click active class */
	const headeranchor = document.querySelectorAll(".mainbody header ul li");
	headeranchor.forEach((ha) => {
		ha.addEventListener("click", (e) => {
			headeranchor.forEach((h) => {
				h.classList.remove("active");
			});
			e.currentTarget?.classList?.add("active");
		});
	});

	const anchor = document.querySelectorAll(".sidebar ul li");
	anchor.forEach((act) => {
		act.addEventListener("click", (e) => {
			anchor.forEach((list) => {
				list.classList.remove("active");
			});
			e.currentTarget?.classList?.add("active");
		});
	});

	const anchorsub = document.querySelectorAll(".sidebar ul li > ul li");
	anchorsub.forEach((sub) => {
		sub.addEventListener("click", (e) => {
			anchorsub.forEach((sublist) => {
				sublist.classList.remove("subactive");
			});
			e.currentTarget?.classList?.add("subactive");
		});
	});

	/*
	 * responsive vertical table for admin panel
	 */
	const dd = document.querySelectorAll(".table-vertical > tbody > tr");
	dd.forEach((el) => {
		const btn = el.querySelector(
			".table-vertical > tbody > tr [data-toggle='custom-dropdown']",
		);
		const td = el.querySelectorAll(".table-vertical > tbody > tr [data-body]");
		btn?.addEventListener("click", () => {
			td.forEach((node) => {
				node.classList.toggle("on");
			});
		});
	});

	/*
	 * all checkbox checked or unchecked posts and pages
	 */
	const chkhead = document.querySelectorAll(".table-vertical .chkgrp");
	const allchk = document.querySelectorAll(
		".table-vertical input[type='checkbox']",
	);
	chkhead.forEach((ch) => {
		ch.addEventListener("click", () => {
			if (!(ch instanceof HTMLInputElement)) return;
			allchk.forEach((el) => {
				if (el instanceof HTMLInputElement) el.checked = ch.checked;
			});
		});
	});
}
