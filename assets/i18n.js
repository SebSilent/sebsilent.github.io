/* Language switch: remembers the choice, keeps the query string, never redirects. */
(function () {
	"use strict";
	var KEY = "sebsilent.lang";
	var LOCALES = ["en", "zh-cn", "es"];

	function localeOf(path) {
		var m = /^\/(en|zh-cn|es)(?:\/|$)/.exec(path || "/");
		return m ? m[1] : null;
	}
	function store(value) {
		if (value) { try { localStorage.setItem(KEY, value); } catch (e) { /* private mode */ } }
	}
	function read() {
		try { return localStorage.getItem(KEY); } catch (e) { return null; }
	}

	var current = localeOf(location.pathname);
	store(current);

	/* An explicit switch keeps the query string and the hash. */
	document.querySelectorAll(".lang-switch a").forEach(function (link) {
		link.addEventListener("click", function (event) {
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) { return; }
			var target = link.getAttribute("href") || "/";
			store(localeOf(target));
			if (location.search || location.hash) {
				event.preventDefault();
				location.href = target.split("?")[0].split("#")[0] + location.search + location.hash;
			}
		});
	});

	/* Root only: offer the remembered language. Never a redirect. */
	if (!current) {
		var saved = read();
		if (saved && saved !== "en" && LOCALES.indexOf(saved) !== -1) {
			var dismissed = false;
			try { dismissed = sessionStorage.getItem("sebsilent.lang.dismissed") === "1"; } catch (e) {}
			if (!dismissed) {
				var label = saved === "zh-cn" ? "简体中文" : "Español";
				var bar = document.createElement("div");
				bar.className = "lang-offer";
				bar.innerHTML = "<span>Prefer <b>" + label + "</b>?</span> " +
					'<a href="/' + saved + '/">Continue in ' + label + "</a> " +
					'<button type="button">Dismiss</button>';
				bar.querySelector("button").addEventListener("click", function () {
					bar.remove();
					try { sessionStorage.setItem("sebsilent.lang.dismissed", "1"); } catch (e) {}
				});
				document.body.insertBefore(bar, document.body.firstChild);
			}
		}
	}
})();
