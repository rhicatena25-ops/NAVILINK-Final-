"use strict";
/* User management: table (10 per page) · Add User modal · archive instead of delete · View Archive */
const EXTRA = { student: [["program", "Program / Grade (e.g. G7)"]], teacher: [["dept", "Department"]], staff: [["post", "Post"], ["spot", "Duty location"]], admin: [] };
PAGES.users = () => `<div class="card"><div class="thead"><h2>${ic("users")} User Management <span class="count" id="uc">0</span></h2>
<div class="tools"><select id="ur" aria-label="Role filter"><option value="">All roles</option><option value="admin">Admin</option><option value="teacher">Teaching</option><option value="staff">Non-Teaching</option><option value="student">Student</option></select><div class="sr">${ic("search")}<input id="us" placeholder="Search name, username or ID…" aria-label="Search users"></div></div>
<div class="acts"><button class="btn ghost" id="uarch">${ic("archive")} View Archive</button><button class="btn" id="uadd">${ic("plus")} Add User</button></div></div>
${tableHTML("ut", ["User details", "Role", "Details", "Status", "Actions"])}</div>`;

PAGES.users.after = async () => {
  let users = (await api("/api/users")).users;
  const ME = state.me.username;
  const detail = u => Object.values(u.details || {}).join(" · ") || "—";
  const T = makeTable("ut", 5, u => `<tr><td><div class="ucell">${avatar(u, "lg")}<div><b>${esc(u.name)}</b><small>@${esc(u.username)}</small></div></div></td><td>${roleBadge(u.role)}</td><td>${esc(detail(u))}</td><td><span class="st on">Active</span></td><td class="nw">${u.username === ME ? '<small class="note">(you)</small>' : u.role === "admin" ? '<small class="note">Protected</small>' : `<button class="act arch" data-arch="${esc(u.username)}">${ic("archive")} Archive</button>`}</td></tr>`, { empty: "No users match." });
  const draw = keep => {
    const q = $("#us").value.trim().toLowerCase(), r = $("#ur").value;
    const rows = users.filter(u => (!r || u.role === r) && (u.name + " " + u.username + " " + detail(u)).toLowerCase().includes(q));
    $("#uc").textContent = rows.length; T.set(rows, keep)
  };
  let tm; $("#us").oninput = () => { clearTimeout(tm); tm = setTimeout(draw, 150) }; $("#ur").onchange = () => draw();

  /* Archive (never delete) */
  $("#ut-b").onclick = async e => {
    const b = e.target.closest("[data-arch]"); if (!b) return;
    const u = users.find(x => x.username === b.dataset.arch); if (!u) return;
    if (!await askAlert("Archive this account?", `${u.name} will no longer be able to log in. You can restore the account anytime from View Archive.`, "Yes, archive")) return;
    try { await api(`/api/users/${encodeURIComponent(u.username)}/archive`, { method: "POST" }); users = users.filter(x => x !== u); draw(true); okAlert("Account archived", u.name + " was moved to the archive.") }
    catch (x) { errAlert("Couldn’t archive", x.message) }
  };

  /* View archive */
  $("#uarch").onclick = async () => {
    let list; try { list = (await api("/api/users?archived=1")).users } catch (x) { errAlert("Couldn’t load the archive", x.message); return }
    const M = modal({ title: "Archived accounts", icon: "archive", wide: true, body: `<div class="sr" style="max-width:none">${ic("search")}<input id="aq" placeholder="Search archived accounts…"></div>${tableHTML("at", ["User details", "Role", "Archived on", "Actions"])}` });
    const AT = makeTable("at", 4, u => `<tr><td><div class="ucell">${avatar(u, "lg")}<div><b>${esc(u.name)}</b><small>@${esc(u.username)}</small></div></div></td><td>${roleBadge(u.role)}</td><td>${esc(u.archived_at || "—")}</td><td class="nw"><button class="act res" data-res="${esc(u.username)}">${ic("restore")} Restore</button></td></tr>`, { empty: "Nothing is archived." });
    const d2 = () => { const q = $("#aq").value.trim().toLowerCase(); AT.set(list.filter(u => (u.name + " " + u.username).toLowerCase().includes(q))) };
    $("#aq").oninput = d2; d2();
    $("#at-b").onclick = async e => {
      const b = e.target.closest("[data-res]"); if (!b) return;
      try { await api(`/api/users/${encodeURIComponent(b.dataset.res)}/restore`, { method: "POST" }); const u = list.find(x => x.username === b.dataset.res); list = list.filter(x => x !== u); users.push(u); d2(); draw(true); okAlert("Account restored", u.name + " can log in again.") }
      catch (x) { errAlert("Couldn’t restore", x.message) }
    }
  };

  /* Add user modal */
  $("#uadd").onclick = () => {
    modal({
      title: "Add New User", icon: "users", submit: "Create Account", submitIcon: "plus",
      body: `<div class="frow">${field("Role", `<select id="ar"><option value="student">Student</option><option value="teacher">Teaching</option><option value="staff">Non-Teaching</option><option value="admin">Admin</option></select>`)}${field("Full name *", `<input id="an" placeholder="e.g. Juan Dela Cruz" maxlength="100">`)}</div><div class="frow">${field("Username *", `<input id="au" placeholder="e.g. teacher17" maxlength="30" autocomplete="off">`)}${field("Password * <small>(min 8 chars)</small>", `<input id="ap" type="password" placeholder="••••••••" maxlength="64" autocomplete="new-password">`)}</div><div id="ax" class="frow"></div>`,
      onOpen: M => { const ex = () => { $("#ax").innerHTML = EXTRA[$("#ar").value].map(([k, l]) => field(l, `<input data-k="${k}" placeholder="${l}" maxlength="40">`)).join("") }; $("#ar").onchange = ex; ex() },
      onSubmit: async (f, M) => {
        const b = { name: $("#an").value.trim(), username: $("#au").value.trim(), password: $("#ap").value, role: $("#ar").value };
        f.querySelectorAll("#ax [data-k]").forEach(i => b[i.dataset.k] = i.value.trim());
        if (!b.name || !b.username || !b.password) { M.setErr("Enter the name, username and password."); return false }
        if (b.password.length < 8) { M.setErr("Password must be at least 8 characters."); return false }
        const r = await api("/api/users", { method: "POST", body: b });
        users.push(r.user); draw(true); okAlert("User added", r.user.name + " can now log in as " + r.user.username + ".")
      }
    })
  };
  draw()
};
boot("users");
