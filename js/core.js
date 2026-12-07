"use strict";
/*  NAVILINK core: shared helpers + app shell (sidebar, header, footer)  */
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const pad = n => String(n).padStart(2, "0");

/* Icons (inline SVG, so nothing has to be downloaded) */
const ICONS = {
    pie: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    speaker: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    archive: '<polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    restore: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    mail: '<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><polyline points="22,6 12,13 2,6"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    bar: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
    arrow: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'
};
const ic = (n, c = "") => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;

/* App state */
const state = { role: null, user: null, me: null, token: null, page: "", theme: localStorage.getItem("nav_theme") || "dark", from: "", dest: "", gps: null, mapError: "", route: null, algo: "astar" };
try { Object.assign(state, JSON.parse(sessionStorage.getItem("nav_ui") || "{}")) } catch (e) { }
const saveUi = () => sessionStorage.setItem("nav_ui", JSON.stringify({ from: state.from, dest: state.dest, gps: state.gps, algo: state.algo }));
const isDark = () => state.theme === "dark" || (state.theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
function applyTheme(v) {
    state.theme = v; localStorage.setItem("nav_theme", v);
    if (v === "auto") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", v);
    const b = document.getElementById("thm");
    if (b) { b.innerHTML = `${ic(isDark() ? "sun" : "moon")}<span>${isDark() ? "Light Mode" : "Dark Mode"}</span>`; b.title = isDark() ? "Switch to light mode" : "Switch to dark mode" }
}
applyTheme(state.theme);

const data = { events: [], anns: [], students: [] };
const PAGES = {};
const ROLE_NAME = { admin: "admin", teacher: "teaching personnel", staff: "non-teaching personnel", student: "student", guest: "guest" };
const ROLE_SHORT = { admin: "Admin", teacher: "Teaching", staff: "Non-Teaching", student: "Student", guest: "Guest" };
const roleBadge = r => `<span class="badge r-${esc(r)}">${esc(ROLE_SHORT[r] || r)}</span>`;
/* [page, icon, label]  – Settings is gone (the theme switch lives in the header) */
const MENUS = {
    admin: [["home", "pie", "Dashboard"], ["users", "users", "User Management"], ["manage", "book", "Student Records"], ["nav", "compass", "GPS & Navigation"], ["events", "calendar", "Event Calendar"], ["schedule", "clock", "Schedule"], ["announce", "speaker", "Announcements"], ["logs", "file", "System Logs"], ["profile", "user", "Profile"]],
    guest: [["home", "pie", "Dashboard"], ["nav", "compass", "GPS & Navigation"], ["events", "calendar", "Event Calendar"], ["announce", "speaker", "Announcements"]],
    teacher: [["home", "pie", "Home"], ["manage", "book", "Student Management"], ["nav", "compass", "Navigation"], ["events", "calendar", "Event Calendar"], ["schedule", "clock", "Schedule"], ["announce", "speaker", "Announcements"], ["profile", "user", "Profile"]],
    staff: [["home", "pie", "Home"], ["nav", "compass", "GPS & Navigation"], ["schedule", "clock", "Schedule"], ["events", "calendar", "Event Calendar"], ["announce", "speaker", "Announcements"], ["profile", "user", "Profile"]],
    student: [["home", "pie", "Home"], ["nav", "compass", "Navigation"], ["events", "calendar", "Event Calendar"], ["schedule", "clock", "Schedule"], ["announce", "speaker", "Announcements"], ["profile", "user", "Profile"]]
};
const FILE = { home: "dashboard.html", nav: "navigation.html", events: "events.html", schedule: "schedule.html", manage: "students.html", users: "users.html", announce: "announcements.html", logs: "logs.html", profile: "profile.html" };
const go = p => { location.href = FILE[p] };
const today = () => { const n = new Date(); return n.getFullYear() + "-" + pad(n.getMonth() + 1) + "-" + pad(n.getDate()) };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const evRow = x => { const d = new Date(x.ts + "T00:00:00"); return `<div class="ev"><div class="date"><small>${MONTHS[d.getMonth()].slice(0, 3).toUpperCase()}</small>${d.getDate()}</div><div><b>${esc(x.title)}</b><small>${esc(x.detail)}</small></div></div>` };
const evHTML = () => data.events.filter(x => x.ts >= today()).slice(0, 5).map(evRow).join("") || '<p class="note">No upcoming events.</p>';
const annHTML = () => data.anns.slice(0, 6).map(a => `<div class="ann"><span><span class="dot">●</span> ${esc(a.text)}</span><small>${esc(a.date)}</small></div>`).join("") || '<p class="note">No announcements.</p>';
const hour = new Date().getHours(), greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
const LOGO = '<svg viewBox="0 0 30 38" width="22" aria-hidden="true"><path d="M15 0C7 0 1 6 1 14c0 10 14 24 14 24s14-14 14-24C29 6 23 0 15 0z" fill="#fff"/><circle cx="15" cy="14" r="5" fill="#c5222a"/></svg>';

/* People: avatar (uploaded picture or initials) */
const initials = n => String(n || "?").trim().split(/\s+/).filter(w => /^\p{L}/u.test(w)).slice(0, 2).map(w => w[0]).join("").toUpperCase() || "?";
const avatar = (u, cls = "") => u && u.avatar ? `<span class="av ${cls}"><img src="${esc(u.avatar)}" alt=""></span>` : `<span class="av ${cls}" aria-hidden="true">${esc(initials(u && u.name))}</span>`;

/*  Alerts (SweetAlert2 when it loads, a built-in look-alike when offline)  */
const MiniSwal = {
    fire(o = {}) {
        return new Promise(res => {
            const b = document.createElement("div"); b.className = "swal-mini-back";
            const ico = { success: "✓", error: "✕", warning: "!", info: "i", question: "?" }[o.icon] || "";
            b.innerHTML = `<div class="swal-mini" role="alertdialog" aria-modal="true">${ico ? `<div class="smi ${o.icon}">${ico}</div>` : ""}<h2>${esc(o.title || "")}</h2>${o.text ? `<p>${esc(o.text)}</p>` : ""}<div class="smb">${o.showCancelButton ? `<button class="btn ghost" data-c>${esc(o.cancelButtonText || "Cancel")}</button>` : ""}${o.showConfirmButton === false ? "" : `<button class="btn" data-ok>${esc(o.confirmButtonText || "OK")}</button>`}</div></div>`;
            const done = v => { b.remove(); res({ isConfirmed: v, isDismissed: !v }) };
            b.onclick = e => { if (e.target === b || e.target.closest("[data-c]")) done(false); else if (e.target.closest("[data-ok]")) done(true) };
            document.body.appendChild(b); const ok = b.querySelector("[data-ok]"); if (ok) ok.focus();
            if (o.timer) setTimeout(() => done(true), o.timer)
        })
    }
};
const SW = () => window.Swal || MiniSwal;
const cssv = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const swalLook = () => ({ background: cssv("--card"), color: cssv("--ink"), confirmButtonColor: "#c5222a", cancelButtonColor: "#7a4a4d" });
const okAlert = (title, text) => SW().fire({ icon: "success", title, text, timer: 2200, timerProgressBar: true, showConfirmButton: false, ...swalLook() });
const errAlert = (title, text) => SW().fire({ icon: "error", title, text, confirmButtonText: "OK", ...swalLook() });
const askAlert = (title, text, yes = "Yes") => SW().fire({ icon: "warning", title, text, showCancelButton: true, confirmButtonText: yes, cancelButtonText: "Cancel", reverseButtons: true, ...swalLook() }).then(r => !!r.isConfirmed);

/*  Modal (opens on top of the page, like “Add New Staff”)  */
const field = (label, input, cls = "") => `<label class="fld ${cls}"><span>${label}</span>${input}</label>`;
function modal({ title, icon = "plus", body, submit = "Save", submitIcon = "check", wide = false, onSubmit, onOpen }) {
    const opener = document.activeElement;
    const back = document.createElement("div"); back.className = "mback";
    const id = "m" + Math.random().toString(36).slice(2, 7);
    back.innerHTML = `<div class="modal${wide ? " wide" : ""}" role="dialog" aria-modal="true" aria-labelledby="${id}"><div class="mhead">${ic(icon)}<h3 id="${id}">${esc(title)}</h3><button type="button" class="mx" aria-label="Close">${ic("x")}</button></div><form class="mbody" novalidate>${body}<p class="err mer" role="alert"></p>${onSubmit ? `<button class="btn wide" type="submit">${ic(submitIcon)} ${esc(submit)}</button>` : ""}</form></div>`;
    document.body.appendChild(back); document.body.classList.add("noscroll");
    const form = back.querySelector("form"), err = back.querySelector(".mer");
    const onKey = e => { if (e.key === "Escape" && !document.querySelector(".swal2-container,.swal-mini-back")) M.close() };
    const M = { el: back, form, setErr: t => { err.textContent = t || "" }, close() { document.removeEventListener("keydown", onKey); back.remove(); document.body.classList.remove("noscroll"); if (opener && opener.focus) opener.focus() } };
    document.addEventListener("keydown", onKey);
    back.onmousedown = e => { if (e.target === back) M.close() };
    back.querySelector(".mx").onclick = M.close;
    form.onsubmit = async e => {
        e.preventDefault(); if (!onSubmit) return;
        const btn = form.querySelector("button[type=submit]"); M.setErr(""); btn.disabled = true;
        try { const r = await onSubmit(form, M); if (r !== false) M.close() }
        catch (x) { M.setErr(x.message || "Something went wrong.") }
        btn.disabled = false
    };
    if (onOpen) onOpen(M);
    const first = form.querySelector("input,select,textarea,button"); if (first) setTimeout(() => first.focus(), 30);
    return M
}

/*  Table with page footer: 10 rows per page, “Showing 1 to 10 of N”, Prev / 1 2 3 / Next  */
const tableHTML = (id, heads, cls = "") => `<div class="tblwrap"><table class="dt ${cls}"><thead><tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody id="${id}-b"></tbody></table></div><div class="tfoot"><span id="${id}-i" class="tinfo"></span><div class="pager" id="${id}-p" role="navigation" aria-label="Pages"></div></div>`;
function makeTable(id, cols, rowHtml, o = {}) {
    const size = o.size || 10, empty = o.empty || "No records found.";
    let page = 1, rows = [];
    const pager = $("#" + id + "-p");
    const draw = () => {
        const pages = Math.max(1, Math.ceil(rows.length / size)); page = Math.min(Math.max(1, page), pages);
        const s = (page - 1) * size, part = rows.slice(s, s + size);
        $("#" + id + "-b").innerHTML = part.map(rowHtml).join("") || `<tr><td colspan="${cols}" class="empty">${esc(empty)}</td></tr>`;
        $("#" + id + "-i").innerHTML = rows.length ? `Showing <b>${s + 1}</b> to <b>${s + part.length}</b> of <b>${rows.length}</b> entries` : "No entries";
        const nums = []; for (let p = 1; p <= pages; p++) if (p === 1 || p === pages || Math.abs(p - page) <= 1) nums.push(p); else if (nums[nums.length - 1] !== "…") nums.push("…");
        pager.innerHTML = `<button type="button" data-p="${page - 1}" ${page <= 1 ? "disabled" : ""}>‹ Prev</button>${nums.map(p => p === "…" ? '<span class="dots">…</span>' : `<button type="button" data-p="${p}" class="${p === page ? "on" : ""}" ${p === page ? 'aria-current="page"' : ""}>${p}</button>`).join("")}<button type="button" data-p="${page + 1}" ${page >= pages ? "disabled" : ""}>Next ›</button>`
    };
    pager.onclick = e => { const b = e.target.closest("[data-p]"); if (!b || b.disabled) return; page = +b.dataset.p; draw(); const w = $("#" + id + "-b").closest(".card"); if (w && w.getBoundingClientRect().top < 0) w.scrollIntoView({ block: "start", behavior: "smooth" }) };
    return { set(r, keep) { rows = r; if (!keep) page = 1; draw() }, get rows() { return rows } }
}

/*  Charts (pure SVG, no library needed)  */
const PAL = ["#e5383b", "#ff9aa0", "#8f1319", "#ffd5d7", "#f4b942", "#a8adb3", "#c97b7e", "#5c2a2d"];
const emptyChart = () => `<div class="empty-chart">${ic("pie")}<span>No data yet</span></div>`;
function pieHTML(items, o = {}) {
    const tot = items.reduce((s, i) => s + i[1], 0); if (!tot) return emptyChart();
    const R = o.pie ? 45 : 68, W = o.pie ? 90 : 28, C = 2 * Math.PI * R; let off = 0;
    const segs = items.filter(i => i[1] > 0).map((it, k) => {
        const len = Math.max(0, C * it[1] / tot - (items.length > 1 ? 1.6 : 0)), s = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="${PAL[k % PAL.length]}" stroke-width="${W}" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}"><title>${esc(it[0])}: ${it[1]} (${Math.round(it[1] / tot * 100)}%)</title></circle>`; off += C * it[1] / tot; return s
    }).join("");
    const mid = o.pie ? "" : `<text x="100" y="102" text-anchor="middle" class="dnum">${tot}</text><text x="100" y="122" text-anchor="middle" class="dlbl">${esc(o.center || "Total")}</text>`;
    const leg = items.map((it, k) => `<li><i style="background:${PAL[k % PAL.length]}"></i><span>${esc(it[0])}</span><b>${it[1]}</b><small>${Math.round(it[1] / tot * 100)}%</small></li>`).join("");
    return `<div class="pie"><svg viewBox="0 0 200 200" role="img" aria-label="${esc(o.label || "Chart")}"><g transform="rotate(-90 100 100)">${segs}</g>${mid}</svg><ul class="legend">${leg}</ul></div>`
}
let chartId = 0;
function barsHTML(items, o = {}) {
    const max = Math.max(0, ...items.map(i => i[1])); if (!max) return emptyChart();
    const id = "bg" + (++chartId), n = items.length, step = Math.max(1, Math.ceil(max / 4)), top = step * 4;
    const W = Math.max(340, n * 54), H = 230, L = 34, B = 28, T = 20, pw = W - L - 8, ph = H - B - T, slot = pw / n, bw = Math.min(40, slot * .58);
    const grid = [0, 1, 2, 3, 4].map(i => { const y = T + ph - ph * i / 4; return `<line x1="${L}" x2="${W - 8}" y1="${y}" y2="${y}" class="gl"/><text x="${L - 8}" y="${y + 4}" text-anchor="end" class="ax">${i * step}</text>` }).join("");
    const bars = items.map((it, k) => { const h = ph * it[1] / top, x = L + slot * k + (slot - bw) / 2, y = T + ph - h; return `<g><rect class="bar" x="${x}" y="${y}" width="${bw}" height="${Math.max(h, it[1] ? 2 : 0)}" rx="6" fill="url(#${id})" style="animation-delay:${k * 55}ms"><title>${esc(it[0])}: ${it[1]}</title></rect>${it[1] ? `<text x="${x + bw / 2}" y="${y - 6}" text-anchor="middle" class="bv">${it[1]}</text>` : ""}<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle" class="ax">${esc(it[0])}</text></g>` }).join("");
    return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || "Bar chart")}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b70"/><stop offset="1" stop-color="#c5222a"/></linearGradient></defs>${grid}${bars}</svg>`
}

/*  API + session  */
async function api(path, o = {}) {
    const r = await fetch(path, { method: o.method || "GET", headers: { "Content-Type": "application/json", ...(state.token ? { Authorization: "Bearer " + state.token } : {}) }, body: o.body ? JSON.stringify(o.body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { if (r.status === 401 && state.token && path !== "/api/login") logout(true); throw Object.assign(new Error(j.message || "Request failed"), { status: r.status }) }
    return j
}
function logout(expired) {
    const t = state.token; if (t && expired !== true) fetch("/api/logout", { method: "POST", headers: { Authorization: "Bearer " + t }, keepalive: true }).catch(() => { });
    sessionStorage.clear(); location.replace("/" + (expired === true ? "?expired=1" : ""))
}
async function loadNeeds(n) {
    const jobs = [];
    if (n.includes("events")) jobs.push(api("/api/events").then(r => { data.events = r.events }));
    if (n.includes("anns")) jobs.push(api("/api/announcements").then(r => { data.anns = r.announcements }));
    if (n.includes("students")) jobs.push(api("/api/students").then(r => { data.students = r.students }));
    if (n.includes("campus")) jobs.push(ensureCampus());
    await Promise.all(jobs)
}
const showErr = x => $("#view").insertAdjacentHTML("afterbegin", `<div class="card"><p class="err">${esc(x.message)}</p></div>`);
async function render() { const pg = PAGES[state.page]; $("#view").innerHTML = pg(); try { if (pg.after) await pg.after() } catch (x) { showErr(x) } }

/* Header chip (name + picture) – repainted after the profile changes */
function paintMe() {
    const el = $("#me"); if (!el) return;
    el.innerHTML = `${avatar(state.me)}<span class="who"><b>${esc(state.user)}</b><small>${esc(ROLE_SHORT[state.role])}</small></span>`
}
const saveMe = () => { try { const ss = JSON.parse(sessionStorage.getItem("nav_session")); ss.me = state.me; sessionStorage.setItem("nav_session", JSON.stringify(ss)) } catch (e) { } };

/* Sidebar: collapse to icons on desktop, slide in/out on phones */
const mobile = () => matchMedia("(max-width:860px)").matches;
const sidebarOpen = () => mobile() ? document.body.classList.contains("sb-open") : !document.body.classList.contains("sb-off");
function setSidebar(open) {
    if (mobile()) document.body.classList.toggle("sb-open", open);
    else { document.body.classList.toggle("sb-off", !open); localStorage.setItem("nav_sb", open ? "1" : "0") }
    const b = $("#burger"); if (b) b.setAttribute("aria-expanded", open)
}

async function boot(name, needs = []) {
    let ss = null; try { ss = JSON.parse(sessionStorage.getItem("nav_session")) } catch (e) { }
    if (!ss || !ss.token) { location.replace("/"); return }
    Object.assign(state, { token: ss.token, me: ss.me, role: ss.me.role, user: ss.me.name, page: name });
    const menu = MENUS[state.role] || [];
    if (!menu.some(m => m[0] === name)) { location.replace("dashboard.html"); return }
    try { const r = await api("/api/me"); state.me = r.user; state.user = r.user.name; saveMe() } catch (e) { }
    if (localStorage.getItem("nav_sb") === "0") document.body.classList.add("sb-off");
    const title = (menu.find(m => m[0] === name) || [])[2] || "";
    document.title = "NAVILINK · " + title;
    const hasProfile = menu.some(m => m[0] === "profile");
    $("#app").innerHTML = `<aside id="sb" aria-label="Main menu"><a class="brand" href="dashboard.html" title="NAVILINK"><span class="pinbox">${LOGO}</span><span class="lbl"><b>NAVILINK</b><small>Where Campus Life Meets Smart Navigation.</small></span></a><nav>${menu.map(m => `<a class="nav" href="${FILE[m[0]]}" title="${esc(m[2])}" ${m[0] === name ? 'aria-current="page"' : ""}>${ic(m[1])}<span class="lbl">${esc(m[2])}</span></a>`).join("")}</nav><button class="nav out" id="lo" title="Log out" type="button">${ic("log out")}<span class="lbl">Log out</span></button></aside><div id="sbmask"></div>
<div class="shell"><header class="topbar"><button class="burger" id="burger" type="button" aria-label="Show or hide the menu" aria-controls="sb" aria-expanded="true">${ic("menu")}</button><h1 class="ptitle">${esc(title)}</h1><span class="grow"></span><button class="pill" id="thm" type="button" aria-label="Switch between light and dark mode"></button><${hasProfile ? 'a href="profile.html" title="My profile"' : "div"} class="pill me" id="me"></${hasProfile ? "a" : "div"}></header>
<main id="view"><p class="note">Loading…</p></main>
<footer class="foot"><span>© 2026 NAVILINK · Batangas City Integrated High School</span><span>Logged in as ${esc(state.user)}</span></footer></div>`;
    $("#lo").onclick = async () => {
        const r = await SW().fire({
            icon: "question",
            title: "Are you sure you want to Log out?",
            text: "You will need to login again to use NAVILINK",
            showCancelButton: true,
            confirmButtonText: "Yes, Log out",
            cancelButtonText: "Stay Logged In",
            reverseButtons: true,
            ...swalLook()
        });
        if (r.isConfirmed) logout();
    }
    $("#thm").onclick = () => applyTheme(isDark() ? "light" : "dark"); applyTheme(state.theme);
    $("#burger").onclick = () => setSidebar(!sidebarOpen()); $("#sbmask").onclick = () => setSidebar(false);
    $("#burger").setAttribute("aria-expanded", sidebarOpen());
    $$("#sb .nav[href]").forEach(a => a.addEventListener("click", () => { if (mobile()) setSidebar(false) }));
    paintMe();
    try { await loadNeeds(needs) } catch (x) { showErr(x) }
    await render()
}
