"use strict";
/* Announcements: table (10 per page) · Post modal (admin) · SweetAlert confirmations */
PAGES.announce = function () {
  const admin = state.role === "admin";
  return `<div class="card"><div class="thead"><h2>${ic("speaker")} ${admin ? "Make Announcements" : "Announcements"} <span class="count" id="ac">0</span></h2><div class="tools"><div class="sr">${ic("search")}<input id="aqs" placeholder="Search announcements…" aria-label="Search announcements"></div></div>${admin ? `<div class="acts"><button class="btn" id="aadd">${ic("plus")} Post Announcement</button></div>` : ""}</div>${tableHTML("an", admin ? ["Announcement", "Date", "Actions"] : ["Announcement", "Date"])}</div>`
};
PAGES.announce.after = () => {
  const admin = state.role === "admin";
  const T = makeTable("an", admin ? 3 : 2, a => `<tr><td>${esc(a.text)}</td><td class="nw">${esc(a.date)}</td>${admin ? `<td class="nw"><button class="act arch" data-del="${a.id}">${ic("trash")} Delete</button></td>` : ""}</tr>`, { empty: "No announcements." });
  const draw = keep => { const q = $("#aqs").value.trim().toLowerCase(), rows = data.anns.filter(a => a.text.toLowerCase().includes(q)); $("#ac").textContent = rows.length; T.set(rows, keep) };
  $("#aqs").oninput = () => draw();
  draw();
  if (!admin) return;
  $("#aadd").onclick = () => modal({
    title: "Post Announcement", icon: "speaker", submit: "Post Announcement", submitIcon: "check", body: field("Announcement *", `<textarea id="at" rows="4" maxlength="500" placeholder="Write an announcement…"></textarea>`),
    onSubmit: async (_, M) => { const t = $("#at").value.trim(); if (!t) { M.setErr("Write the announcement first."); return false } data.anns = (await api("/api/announcements", { method: "POST", body: { text: t } })).announcements; draw(); okAlert("Announcement posted", "Everyone can see it now.") }
  });
  $("#an-b").onclick = async e => {
    const b = e.target.closest("[data-del]"); if (!b) return;
    if (!await askAlert("Delete this announcement?", "It will disappear for everyone.", "Yes, delete")) return;
    try { data.anns = (await api("/api/announcements/" + b.dataset.del, { method: "DELETE" })).announcements; draw(true); okAlert("Announcement deleted") }
    catch (x) { errAlert("Couldn’t delete", x.message) }
  }
};
boot("announce", ["anns"]);
