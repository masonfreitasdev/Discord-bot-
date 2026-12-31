const express = require("express");
const crypto = require("node:crypto");
const path = require("node:path");

function createDashboard(client, db, saveData) {
  const app = express();
  const sessions = new Map();
  const states = new Map();
  const port = Number(process.env.DASHBOARD_PORT || process.env.PORT || 3000);
  const clientId = process.env.CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  const redirectUri = process.env.DASHBOARD_REDIRECT_URI || `http://localhost:${port}/auth/callback`;
  const secret = process.env.DASHBOARD_SESSION_SECRET;
  const admins = new Set((process.env.DASHBOARD_ADMIN_IDS || "").split(",").map(x => x.trim()).filter(Boolean));
  const cookieName = "shoreline_session";

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "32kb" }));

  function sign(value) {
    return crypto.createHmac("sha256", secret || "development-only-change-me").update(value).digest("hex");
  }
  function cookie(req) {
    const raw = (req.headers.cookie || "").split(";").map(x => x.trim()).find(x => x.startsWith(cookieName + "="));
    return raw ? decodeURIComponent(raw.slice(cookieName.length + 1)) : null;
  }
  function sessionFor(req) {
    const token = cookie(req);
    if (!token) return null;
    const [id, signature] = token.split(".");
    if (!id || !signature) return null;
    const expected = sign(id);
    const suppliedBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (suppliedBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(suppliedBuffer, expectedBuffer)) return null;
    const session = sessions.get(id);
    if (!session || session.expiresAt < Date.now()) {
      sessions.delete(id);
      return null;
    }
    return session;
  }
  function requireAuth(req, res, next) {
    const session = sessionFor(req);
    if (!session) return res.status(401).json({ error: "Please sign in with Discord." });
    if (!admins.has(session.user.id)) return res.status(403).json({ error: "Your Discord account is not on the dashboard administrator allowlist." });
    req.dashboardUser = session.user;
    next();
  }
  function safeCount(value) { return value && typeof value === "object" ? Object.keys(value).length : 0; }

  app.get("/auth/login", (req, res) => {
    if (!clientId || !clientSecret || !secret || admins.size === 0) return res.status(503).send("Dashboard OAuth is not configured. Set CLIENT_ID, DISCORD_CLIENT_SECRET, DASHBOARD_SESSION_SECRET and DASHBOARD_ADMIN_IDS.");
    const state = crypto.randomBytes(24).toString("hex");
    states.set(state, Date.now() + 10 * 60 * 1000);
    const url = new URL("https://discord.com/oauth2/authorize");
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "identify");
    url.searchParams.set("state", state);
    res.redirect(url.toString());
  });

  app.get("/auth/callback", async (req, res) => {
    const state = String(req.query.state || "");
    const expires = states.get(state);
    states.delete(state);
    if (!expires || expires < Date.now() || !req.query.code) return res.status(400).send("Invalid or expired sign-in request.");
    try {
      const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: "authorization_code",
          code: String(req.query.code),
          redirect_uri: redirectUri
        })
      });
      const token = await tokenResponse.json();
      if (!tokenResponse.ok) throw new Error(token.error_description || "Discord token exchange failed");
      const userResponse = await fetch("https://discord.com/api/users/@me", { headers: { Authorization: `Bearer ${token.access_token}` } });
      const user = await userResponse.json();
      if (!userResponse.ok || !admins.has(user.id)) return res.status(403).send("This Discord account is not authorized to access Shoreline District administration.");
      const id = crypto.randomBytes(32).toString("hex");
      sessions.set(id, { user: { id: user.id, username: user.username, global_name: user.global_name, avatar: user.avatar }, expiresAt: Date.now() + 8 * 60 * 60 * 1000 });
      const secure = req.secure ? "; Secure" : "";
      res.setHeader("Set-Cookie", `${cookieName}=${id}.${sign(id)}; HttpOnly${secure}; SameSite=Lax; Path=/; Max-Age=28800`);
      res.redirect("/");
    } catch (error) {
      console.error("Dashboard OAuth error:", error);
      res.status(502).send("Discord sign-in failed. Please try again.");
    }
  });

  app.post("/auth/logout", (req, res) => {
    const token = cookie(req);
    if (token) sessions.delete(token.split(".")[0]);
    res.setHeader("Set-Cookie", `${cookieName}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
    res.json({ ok: true });
  });

  app.get("/api/me", requireAuth, (req, res) => res.json({ user: req.dashboardUser, brand: "Shoreline District" }));

  app.get("/api/overview", requireAuth, (req, res) => {
    const guilds = [...client.guilds.cache.values()].map(g => ({
      id: g.id, name: g.name, memberCount: g.memberCount, icon: g.iconURL({ size: 64 })
    }));
    const ticketGuilds = db.tickets || {};
    const ticketsOpen = Object.values(ticketGuilds).reduce((n, g) => n + safeCount(g.open), 0);
    const moderation = db.moderation || {};
    const moderationCount = Object.values(moderation).reduce((n, list) => n + (Array.isArray(list) ? list.length : 0), 0);
    const departments = db.departments || {};
    const departmentCount = Object.values(departments).reduce((n, g) => n + safeCount(g), 0);
    res.json({
      bot: { ready: client.isReady(), tag: client.user?.tag || null, uptime: client.uptime || 0, guildCount: guilds.length },
      guilds, ticketsOpen, moderationCount, departmentCount,
      commandCount: client.commands.size
    });
  });

  app.get("/api/tickets", requireAuth, (req, res) => {
    const rows = [];
    for (const [guildId, data] of Object.entries(db.tickets || {})) {
      for (const ticket of Object.values(data.open || {})) rows.push({ guildId, ...ticket });
    }
    res.json({ tickets: rows.sort((a, b) => b.openedAt - a.openedAt).slice(0, 100) });
  });

  app.get("/api/moderation", requireAuth, (req, res) => {
    const rows = [];
    for (const [guildId, entries] of Object.entries(db.moderation || {})) {
      for (const entry of entries || []) rows.push({ guildId, ...entry });
    }
    res.json({ entries: rows.sort((a, b) => b.at - a.at).slice(0, 100) });
  });

  app.get("/api/departments", requireAuth, (req, res) => {
    const rows = [];
    for (const [guildId, departments] of Object.entries(db.departments || {})) {
      for (const [key, department] of Object.entries(departments || {})) {
        const members = Object.entries(department.members || {}).map(([userId, member]) => ({
          userId, rank: member.rank || "Member", joinedAt: member.joinedAt || null
        }));
        rows.push({ guildId, key, name: department.name || key, memberCount: members.length, members });
      }
    }
    res.json({ departments: rows.sort((a, b) => a.name.localeCompare(b.name)) });
  });

  app.get("/api/sessions", requireAuth, (req, res) => {
    const rows = Object.entries(db.sessions || {}).map(([guildId, session]) => ({ guildId, ...session }));
    res.json({ sessions: rows });
  });

  app.post("/api/announce", requireAuth, async (req, res) => {
    const { guildId, channelId, title, message } = req.body || {};
    if (![guildId, channelId, title, message].every(v => typeof v === "string" && v.trim()) || title.length > 200 || message.length > 3500) return res.status(400).json({ error: "Provide a guild, channel, title and message within the allowed lengths." });
    try {
      const guild = await client.guilds.fetch(guildId);
      const member = await guild.members.fetch(req.dashboardUser.id);
      if (!member.permissions.has("ManageGuild")) return res.status(403).json({ error: "Manage Server permission is required." });
      const channel = await guild.channels.fetch(channelId);
      if (!channel?.isTextBased() || !channel.guild || channel.guild.id !== guild.id) return res.status(400).json({ error: "The selected channel is not a text channel in that server." });
      const { EmbedBuilder } = require("discord.js");
      await channel.send({ embeds: [new EmbedBuilder().setColor(0x17365D).setTitle(title.trim()).setDescription(message.trim()).setFooter({ text: "SHORELINE DISTRICT • OFFICIAL ANNOUNCEMENT" }).setTimestamp()] });
      res.json({ ok: true });
    } catch (error) {
      console.error("Dashboard announcement failed:", error);
      res.status(500).json({ error: "Announcement could not be sent. Check bot and channel permissions." });
    }
  });

  app.use(express.static(path.join(__dirname, "..", "dashboard", "public"), { extensions: ["html"] }));
  app.get("*", (req, res) => res.sendFile(path.join(__dirname, "..", "dashboard", "public", "index.html")));
  const server = app.listen(port, () => console.log(`Shoreline District dashboard listening on port ${port}`));
  return server;
}

module.exports = { createDashboard };
