const $ = id => document.getElementById(id);
let overview = null;
const pages = ["overview","tickets","departments","sessions","moderation","announcements"];
function showPage(page) {
  pages.forEach(p => { const el = $(p + "-page"); if (el) el.classList.toggle("hidden", p !== page); });
  $("page-title").textContent = page === "overview" ? "Overview" : page[0].toUpperCase() + page.slice(1);
  document.querySelectorAll(".nav").forEach(b => b.classList.toggle("active", b.dataset.page === page));
  const loaders = { tickets: loadTickets, departments: loadDepartments, sessions: loadSessions, moderation: loadModeration };
  if (loaders[page]) loaders[page]().catch(e => showError(page, e));
}
document.querySelectorAll("[data-page]").forEach(b => b.addEventListener("click", () => showPage(b.dataset.page)));
function duration(ms) { let s=Math.floor(ms/1000),d=Math.floor(s/86400);s%=86400;let h=Math.floor(s/3600);s%=3600;let m=Math.floor(s/60);return d+"d "+h+"h "+m+"m"; }
function esc(v) { return String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function table(headers, rows) {
  if (!rows.length) return '<div class="empty">No records found.</div>';
  return '<div style="overflow:auto"><table class="table"><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div>';
}
async function api(url, options) {
  const r = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "Request failed");
  return data;
}
function showError(page, error) {
  const target = ({tickets:"tickets-table",departments:"departments-table",sessions:"sessions-table",moderation:"mod-table"})[page];
  if (target) $(target).innerHTML = '<div class="empty">'+esc(error.message)+'</div>';
}
async function load() {
  try {
    const me = await api("/api/me");
    $("login-view").classList.add("hidden"); $("app-view").classList.remove("hidden");
    $("username").textContent = me.user.global_name || me.user.username;
    $("avatar").src = me.user.avatar ? "https://cdn.discordapp.com/avatars/"+me.user.id+"/"+me.user.avatar+".png?size=64" : "https://cdn.discordapp.com/embed/avatars/0.png";
    overview = await api("/api/overview");
    $("connection").textContent = "Connected";
    $("bot-status").textContent = overview.bot.ready ? "ONLINE" : "OFFLINE";
    $("bot-tag").textContent = overview.bot.tag || "Not connected";
    $("guild-count").textContent = overview.bot.guildCount;
    $("ticket-count").textContent = overview.ticketsOpen;
    $("mod-count").textContent = overview.moderationCount;
    $("command-count").textContent = overview.commandCount;
    $("department-count").textContent = overview.departmentCount;
    $("uptime").textContent = duration(overview.bot.uptime);
    $("guilds").innerHTML = overview.guilds.map(g=>'<div class="guild"><img src="'+(g.icon||"https://cdn.discordapp.com/embed/avatars/0.png")+'"><div><b>'+esc(g.name)+'</b><small>'+Number(g.memberCount||0).toLocaleString()+' members</small></div></div>').join("") || '<div class="empty">The bot is not connected to any servers.</div>';
    $("announce-guild").innerHTML = overview.guilds.map(g=>'<option value="'+esc(g.id)+'">'+esc(g.name)+'</option>').join("");
  } catch(e) {
    $("connection").textContent = "Unavailable"; $("app-view").classList.add("hidden"); $("login-view").classList.remove("hidden");
    $("login-view").querySelector("p").textContent = e.message;
  }
}
async function loadTickets() {
  const d = await api("/api/tickets");
  $("tickets-table").innerHTML = table(["Ticket","Category","Owner","Claimed by","Opened"], d.tickets.map(t=>'<tr><td>#'+esc(t.number)+'</td><td>'+esc(t.type)+'</td><td>'+esc(t.openerId)+'</td><td>'+esc(t.claimedBy||"Unassigned")+'</td><td>'+ (t.openedAt?new Date(t.openedAt).toLocaleString():"—") +'</td></tr>'));
}
async function loadDepartments() {
  const d = await api("/api/departments");
  $("departments-table").innerHTML = d.departments.length ? d.departments.map(dept=>'<section class="department-card"><div class="department-heading"><div><h4>'+esc(dept.name)+'</h4><small>'+esc(dept.guildId)+'</small></div><span class="pill">'+dept.memberCount+' MEMBERS</span></div>'+table(["Discord user ID","Rank","Joined"],dept.members.map(m=>'<tr><td>'+esc(m.userId)+'</td><td>'+esc(m.rank)+'</td><td>'+(m.joinedAt?new Date(m.joinedAt).toLocaleDateString():"—")+'</td></tr>'))+'</section>').join("") : '<div class="empty">No departments have been created yet. Use /department create in Discord.</div>';
}
async function loadSessions() {
  const d = await api("/api/sessions");
  $("sessions-table").innerHTML = table(["Server ID","Status","Started by","Started","Details / last duration"], d.sessions.map(s=>'<tr><td>'+esc(s.guildId)+'</td><td><span class="pill">'+(s.active?"ACTIVE":"INACTIVE")+'</span></td><td>'+esc(s.startedBy||"—")+'</td><td>'+(s.startedAt?new Date(s.startedAt).toLocaleString():"—")+'</td><td>'+esc(s.active?(s.details||"No details"):(s.lastDurationMinutes!=null?s.lastDurationMinutes+" min":"No active session"))+'</td></tr>'));
}
async function loadModeration() {
  const d = await api("/api/moderation");
  $("mod-table").innerHTML = table(["Action","Member","Moderator","Reason","Date"], d.entries.map(x=>'<tr><td>'+esc(x.action)+'</td><td>'+esc(x.targetId)+'</td><td>'+esc(x.moderatorId)+'</td><td>'+esc(x.reason)+'</td><td>'+(x.at?new Date(x.at).toLocaleString():"—")+'</td></tr>'));
}
$("refresh").addEventListener("click", load);
$("reload-tickets").addEventListener("click",()=>loadTickets().catch(e=>showError("tickets",e)));
$("reload-departments").addEventListener("click",()=>loadDepartments().catch(e=>showError("departments",e)));
$("reload-sessions").addEventListener("click",()=>loadSessions().catch(e=>showError("sessions",e)));
$("reload-mod").addEventListener("click",()=>loadModeration().catch(e=>showError("moderation",e)));
$("announce-form").addEventListener("submit",async e=>{
  e.preventDefault(); $("announce-result").textContent="Publishing…";
  try {
    await api("/api/announce",{method:"POST",body:JSON.stringify({guildId:$("announce-guild").value,channelId:$("announce-channel").value,title:$("announce-title").value,message:$("announce-message").value})});
    $("announce-result").textContent="Announcement published."; e.target.reset();
  } catch(err) { $("announce-result").textContent=err.message; }
});
$("logout").addEventListener("click",async()=>{try{await api("/auth/logout",{method:"POST"});}finally{location.reload();}});
load();
setInterval(()=>{if(overview)load().catch(()=>{});},60000);