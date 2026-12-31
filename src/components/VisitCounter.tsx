import { useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";

declare global {
	interface Window {
		bloodhog?: { push: (call: [string]) => unknown };
	}
}

// Counts views of the lobby on chat.nrby.xyz with bloodhog, without cookies.
// Never room names, and never on another host.
const HOST = /^chat\.nrby\.xyz$/;
const COUNTED = /^\/$/;
const TAG = `${HOST}.test(location.hostname)&&(async u=>{try{await fetch(u,{referrerPolicy:"no-referrer"});await import(u)}catch{}})("https://app.bloodhog.com/t.js?k=bhp_L18NH6siYj037Su9b7lYAV_GmHzTCHk72ir2WW5JYbE")`;

export function VisitCounter() {
	const router = useRouter();
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const [tagged] = useState(() => COUNTED.test(pathname));

	useEffect(() => {
		if (!tagged || !HOST.test(window.location.hostname)) return;
		// The script also reports errors, so it must not live on in a page that is
		// not counted: going to one loads a new document.
		return router.history.block({
			enableBeforeUnload: false,
			blockerFn: ({ nextLocation, action }) => {
				if (COUNTED.test(nextLocation.pathname)) return false;
				if (action === "PUSH" || action === "REPLACE") {
					window.location.assign(nextLocation.href);
				} else {
					window.location.reload();
				}
				return new Promise(() => {});
			},
		});
	}, [router, tagged]);

	useEffect(() => {
		if (!tagged || !COUNTED.test(pathname)) return;
		if (!HOST.test(window.location.hostname)) return;
		window.bloodhog ??= [] as Array<[string]>;
		window.bloodhog.push(["page"]);
	}, [tagged, pathname]);

	if (!tagged) return null;
	return (
		<script
			data-manual
			referrerPolicy="no-referrer"
			// biome-ignore lint/security/noDangerouslySetInnerHtml: static script
			dangerouslySetInnerHTML={{ __html: TAG }}
		/>
	);
}
