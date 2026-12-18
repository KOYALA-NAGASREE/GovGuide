import express, { Request, Response, NextFunction } from "express";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface AuthTokenPayload {
  user_id: string;
  name: string;
  email: string;
  role: "citizen" | "admin";
  exp: number;
}

interface AuthedRequest extends Request {
  authUser?: AuthTokenPayload;
}

// Session signing secret from env or generated once per server process
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

// Salted scrypt hash for the authorized administrator credential
const ADMIN_PASSWORD_HASH =
  "6d28c8f3faa53c324fe29b210d9d0049:72e54eba938325bb30f97defd5a80d92131c757cd7c55aa59e7b53cca8a57e9ea9eed4971dad0fcdfa1f6a0600a9fe04a0772fda96a8b027abfd9e8f1c91b56c";

const AUTHORIZED_ADMINS: Record<string, { user_id: string; username: string; email: string }> = {
  sushanth_admin: {
    user_id: "admin-sushanth",
    username: "Sushanth_admin",
    email: "Sushanth_admin@govguide.admin"
  },
  sowmya_admin: {
    user_id: "admin-sowmya",
    username: "Sowmya_admin",
    email: "Sowmya_admin@govguide.admin"
  },
  nagasree_admin: {
    user_id: "admin-nagasree",
    username: "Nagasree_admin",
    email: "Nagasree_admin@govguide.admin"
  }
};

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || "").trim();
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, "hex");
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function verifyPlainSecret(input: string, expected: string): boolean {
  const a = crypto.createHash("sha256").update(input).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function signAuthToken(payload: Omit<AuthTokenPayload, "exp">): string {
  const fullPayload: AuthTokenPayload = {
    ...payload,
    exp: Date.now() + TOKEN_TTL_MS
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyAuthToken(token: string): AuthTokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as AuthTokenPayload;
    if (!decoded || typeof decoded.exp !== "number" || decoded.exp < Date.now()) {
      return null;
    }
    if (decoded.role !== "admin" && decoded.role !== "citizen") {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  return authHeader.slice(7).trim() || null;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: "Admin login required to perform this action." });
  }
  const payload = verifyAuthToken(token);
  if (!payload) {
    return res.status(401).json({ error: "Your session has expired or is invalid. Please sign in again." });
  }
  if (payload.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Only logged-in administrators can add or remove schemes." });
  }
  req.authUser = payload;
  next();
}

function sanitizeHttpUrl(rawUrl: unknown, fallback = "https://india.gov.in"): { ok: boolean; url: string } {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return { ok: true, url: fallback };
  }
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { ok: false, url: fallback };
    }
    return { ok: true, url: parsed.toString() };
  } catch {
    return { ok: false, url: fallback };
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // In-memory citizen auth store (hashed credentials only)
  const citizenUsers = new Map<string, { user_id: string; name: string; email: string; passwordHash: string; created_at: string }>();

  // In-memory server-authoritative scheme changes
  let addedSchemes: any[] = [];
  const deletedSchemeIds = new Set<string>();
  let replacedCatalog: any[] | null = null;
  const auditLogs: any[] = [
    {
      verification_id: "v-1",
      scheme_id: "pm-kisan-2024",
      scheme_name: "PM-KISAN",
      field_changed: "last_verified_at",
      old_value: "2026-07-01",
      new_value: "2026-08-15",
      changed_by: "GovGuide Review Team",
      reason: "Periodic quarterly guideline synchronization",
      changed_at: "2026-08-15"
    }
  ];

  // API Routes
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Admin authentication is strictly restricted to the 3 authorized admins
  app.get("/api/auth/admin-status", (_req, res) => {
    const hasEnv = Boolean(getEnvAdminPasscode());
    res.json({
      adminConfigured: true,
      usingEnvPasscode: hasEnv,
      restrictedAdminsOnly: true
    });
  });

  // Self-service admin setup is disabled so no unauthorized user can claim admin access
  app.post("/api/auth/admin/setup", (_req, res) => {
    return res.status(403).json({
      error: "Admin registration is disabled. Only the 3 authorized administrators can sign in."
    });
  });

  // Admin Login (strictly limited to Sushanth_admin, Sowmya_admin, Nagasree_admin)
  app.post("/api/auth/admin/login", (req, res) => {
    const { username, email, password } = req.body || {};
    const rawUsername =
      typeof username === "string" ? username : typeof email === "string" ? email : "";
    const normalizedUsername = rawUsername.trim().toLowerCase();

    if (!normalizedUsername || typeof password !== "string" || !password) {
      return res.status(400).json({ error: "Admin username and password are required." });
    }

    const adminRecord = AUTHORIZED_ADMINS[normalizedUsername];
    const envPasscode = getEnvAdminPasscode();
    const passwordMatches = envPasscode
      ? verifyPlainSecret(password, envPasscode)
      : verifyPasswordHash(password, ADMIN_PASSWORD_HASH);

    if (!adminRecord || !passwordMatches) {
      return res.status(401).json({
        error: "Invalid admin username or password. Only authorized administrators can sign in."
      });
    }

    const userPayload = {
      user_id: adminRecord.user_id,
      name: adminRecord.username,
      email: adminRecord.email,
      role: "admin" as const
    };
    return res.json({
      token: signAuthToken(userPayload),
      user: {
        ...userPayload,
        preferred_language: "en",
        created_at: new Date().toISOString()
      }
    });
  });

  // Citizen Registration (strictly role = 'citizen')
  app.post("/api/auth/citizen/register", (req, res) => {
    const { name, email, password } = req.body || {};
    if (typeof email !== "string" || !email.includes("@")) {
      return res.status(400).json({ error: "Valid email address is required." });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (citizenUsers.has(normalizedEmail)) {
      return res.status(409).json({ error: "An account with this email already exists. Please sign in." });
    }

    const displayName = typeof name === "string" && name.trim() ? name.trim().slice(0, 60) : normalizedEmail.split("@")[0];
    const user_id = `usr-${crypto.randomUUID()}`;
    const created_at = new Date().toISOString();

    citizenUsers.set(normalizedEmail, {
      user_id,
      name: displayName,
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      created_at
    });

    const token = signAuthToken({
      user_id,
      name: displayName,
      email: normalizedEmail,
      role: "citizen"
    });

    return res.status(201).json({
      token,
      user: {
        user_id,
        name: displayName,
        email: normalizedEmail,
        role: "citizen",
        preferred_language: "en",
        created_at
      }
    });
  });

  // Citizen Login (strictly role = 'citizen')
  app.post("/api/auth/citizen/login", (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const record = citizenUsers.get(normalizedEmail);
    if (!record || !verifyPasswordHash(password, record.passwordHash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = signAuthToken({
      user_id: record.user_id,
      name: record.name,
      email: record.email,
      role: "citizen"
    });

    return res.json({
      token,
      user: {
        user_id: record.user_id,
        name: record.name,
        email: record.email,
        role: "citizen",
        preferred_language: "en",
        created_at: record.created_at
      }
    });
  });

  // Session Verification
  app.get("/api/auth/me", (req, res) => {
    const token = extractBearerToken(req);
    const payload = token ? verifyAuthToken(token) : null;
    if (!payload) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    return res.json({ user: payload });
  });

  // Public read of server-stored scheme additions/removals & audit logs
  app.get("/api/schemes/state", (_req, res) => {
    res.json({
      addedSchemes,
      deletedSchemeIds: Array.from(deletedSchemeIds),
      replacedCatalog,
      auditLogs
    });
  });

  // Admin-only: Add new scheme
  app.post("/api/schemes", requireAdmin, (req: AuthedRequest, res) => {
    const input = req.body?.scheme;
    if (!input || typeof input !== "object") {
      return res.status(400).json({ error: "Invalid scheme payload." });
    }

    const schemeName = typeof input.scheme_name === "string" ? input.scheme_name.trim() : "";
    const ministry = typeof input.ministry === "string" ? input.ministry.trim() : "";
    const benefits = typeof input.benefits === "string" ? input.benefits.trim() : "";

    if (!schemeName || !ministry || !benefits) {
      return res.status(400).json({ error: "Scheme name, ministry, and benefits are required." });
    }

    const appUrlCheck = sanitizeHttpUrl(input.application_url, "https://india.gov.in");
    const officialSrcCheck = sanitizeHttpUrl(input.official_source_url, "https://india.gov.in");
    const srcUrlCheck = sanitizeHttpUrl(input.source_url, "https://www.myscheme.gov.in");
    if (!appUrlCheck.ok || !officialSrcCheck.ok || !srcUrlCheck.ok) {
      return res.status(400).json({ error: "URLs must start with http:// or https://." });
    }

    const schemeId = typeof input.scheme_id === "string" && input.scheme_id.trim()
      ? input.scheme_id.trim()
      : `scheme-${Date.now()}`;

    const sanitizedScheme = {
      ...input,
      slug: schemeId,
      scheme_id: schemeId,
      scheme_name: schemeName,
      ministry,
      benefits,
      application_url: appUrlCheck.url,
      official_source_url: officialSrcCheck.url,
      source_url: srcUrlCheck.url,
      verified_by: req.authUser?.name || "Project Admin",
      last_verified_at: new Date().toISOString().split("T")[0]
    };

    if (replacedCatalog) {
      replacedCatalog = [sanitizedScheme, ...replacedCatalog];
    } else {
      addedSchemes = [sanitizedScheme, ...addedSchemes.filter((s) => s.scheme_id !== schemeId)];
    }
    deletedSchemeIds.delete(schemeId);

    const newLog = {
      verification_id: `audit-${Date.now()}`,
      scheme_id: sanitizedScheme.scheme_id,
      scheme_name: sanitizedScheme.scheme_name,
      field_changed: "CREATE_SCHEME",
      old_value: "None",
      new_value: "Active",
      changed_by: req.authUser?.name || req.authUser?.email || "Project Admin",
      reason: "New scheme added by logged-in admin",
      changed_at: new Date().toISOString().split("T")[0]
    };
    auditLogs.unshift(newLog);

    return res.status(201).json({ scheme: sanitizedScheme, auditLog: newLog });
  });

  // Admin-only: Remove scheme
  app.delete("/api/schemes/:id", requireAdmin, (req: AuthedRequest, res) => {
    const schemeId = (req.params.id || "").trim();
    if (!schemeId) {
      return res.status(400).json({ error: "Scheme ID is required." });
    }

    const removedFromAdded = addedSchemes.find((s) => s.scheme_id === schemeId || s.slug === schemeId);
    const removedFromReplaced = replacedCatalog?.find((s) => s.scheme_id === schemeId || s.slug === schemeId);
    const removedName = removedFromAdded?.scheme_name || removedFromReplaced?.scheme_name || schemeId;

    addedSchemes = addedSchemes.filter((s) => s.scheme_id !== schemeId && s.slug !== schemeId);
    if (replacedCatalog) {
      replacedCatalog = replacedCatalog.filter((s) => s.scheme_id !== schemeId && s.slug !== schemeId);
    }
    deletedSchemeIds.add(schemeId);

    const newLog = {
      verification_id: `audit-${Date.now()}`,
      scheme_id: schemeId,
      scheme_name: removedName,
      field_changed: "REMOVE_SCHEME",
      old_value: "Active",
      new_value: "Removed",
      changed_by: req.authUser?.name || req.authUser?.email || "Project Admin",
      reason: "Scheme removed by logged-in admin",
      changed_at: new Date().toISOString().split("T")[0]
    };
    auditLogs.unshift(newLog);

    return res.json({ deletedId: schemeId, auditLog: newLog });
  });

  // Admin-only: Replace dataset catalog
  app.post("/api/schemes/catalog", requireAdmin, (req: AuthedRequest, res) => {
    const incoming = req.body?.schemes;
    if (!Array.isArray(incoming) || incoming.length === 0) {
      return res.status(400).json({ error: "A non-empty array of schemes is required." });
    }
    replacedCatalog = incoming;
    addedSchemes = [];
    deletedSchemeIds.clear();

    const newLog = {
      verification_id: `audit-${Date.now()}`,
      scheme_id: "catalog-bulk",
      scheme_name: `Bulk Dataset (${incoming.length} schemes)`,
      field_changed: "REPLACE_CATALOG",
      old_value: "Previous",
      new_value: `${incoming.length} schemes`,
      changed_by: req.authUser?.name || req.authUser?.email || "Project Admin",
      reason: "Dataset imported by logged-in admin",
      changed_at: new Date().toISOString().split("T")[0]
    };
    auditLogs.unshift(newLog);

    return res.json({ count: incoming.length, auditLog: newLog });
  });

  // Admin-only: Reset catalog to baseline
  app.post("/api/schemes/reset", requireAdmin, (req: AuthedRequest, res) => {
    replacedCatalog = null;
    addedSchemes = [];
    deletedSchemeIds.clear();

    const newLog = {
      verification_id: `audit-${Date.now()}`,
      scheme_id: "catalog-reset",
      scheme_name: "Baseline MyScheme Catalog",
      field_changed: "RESET_CATALOG",
      old_value: "Custom",
      new_value: "Baseline",
      changed_by: req.authUser?.name || req.authUser?.email || "Project Admin",
      reason: "Database reset to baseline by logged-in admin",
      changed_at: new Date().toISOString().split("T")[0]
    };
    auditLogs.unshift(newLog);

    return res.json({ ok: true, auditLog: newLog });
  });

  // Chat API endpoint powered by Gemini 3.8 Flash (server-side)
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, conversationHistory, userProfile, language, contextSchemes } = req.body;

      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        // Signal to client that Gemini API key is not yet set, so it can use local grounded AI engine
        return res.json({
          response: null,
          hasApiKey: false,
          fallbackReason: "GEMINI_API_KEY_NOT_CONFIGURED"
        });
      }

      const ai = new GoogleGenAI({ apiKey });

      // Build context from top matching schemes to ground Gemini
      let groundedContext = "";
      if (Array.isArray(contextSchemes) && contextSchemes.length > 0) {
        groundedContext = "\n\nRELEVANT GOVERNMENT SCHEMES FROM REFERENCE DATABASE:\n" + 
          contextSchemes.slice(0, 8).map((s: any, idx: number) => 
            `[Scheme ${idx + 1}] ID: ${s.scheme_id} | Name: ${s.scheme_name} | Level: ${s.government_level || s.level} | State: ${s.state} | Category: ${s.category_id}\n` +
            `Benefits: ${s.benefits}\n` +
            `Eligibility: ${s.eligibility}\n` +
            `Application Mode: ${s.application_mode} | Portal: ${s.official_portal_url || 'N/A'}`
          ).join("\n---\n");
      }

      let profileContext = "";
      if (userProfile) {
        profileContext = `\n\nACTIVE CITIZEN PROFILE:
- Age: ${userProfile.age || 'Not specified'}
- State: ${userProfile.state || 'All India'}
- Gender: ${userProfile.gender || 'Not specified'}
- Social Category: ${userProfile.social_category || 'General'}
- Occupation: ${userProfile.occupation || 'General'}
- Annual Income: ₹${userProfile.annual_income?.toLocaleString() || 'Not specified'}
- BPL Card Holder: ${userProfile.is_bpl_card_holder ? 'Yes' : 'No'}
- Farmer: ${userProfile.is_farmer ? 'Yes' : 'No'} (Land: ${userProfile.land_ownership_acres || 0} acres)`;
      }

      const systemInstruction = `You are "GovGuide AI Assistant", an empathetic, clear, and helpful government welfare scheme information assistant for Indian citizens.
You have access to a MyScheme reference dataset of 4,670+ welfare schemes across Central and State Governments.
Language requested: ${language === 'hi' ? 'Hindi' : language === 'te' ? 'Telugu' : 'English'}.

Core Guidelines:
1. Provide clear, accurate, and actionable information on government welfare schemes, eligibility criteria, benefits, documents required, and how to apply.
2. If the citizen asks about eligibility, compare their profile details with the requirements clearly and note that final eligibility is determined by government authorities.
3. Mention specific scheme names clearly. Whenever relevant, cite the schemes provided in the grounded context.
4. Format your response cleanly with short bullet points and clear sections.
5. If the user asks in Telugu or Hindi, respond naturally in that language (using Telugu script or Devanagari).
6. Always remind users that GovGuide is an independent information tool and they must verify final eligibility and apply on the official government portal.`;

      // Construct history messages
      const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

      if (Array.isArray(conversationHistory)) {
        for (const item of conversationHistory.slice(-6)) {
          if (item.role === 'user' || item.role === 'model') {
            contents.push({
              role: item.role,
              parts: [{ text: item.text }]
            });
          }
        }
      }

      // Append current message with context
      contents.push({
        role: 'user',
        parts: [{
          text: `${message}${profileContext}${groundedContext}`
        }]
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents,
        config: {
          systemInstruction: {
            parts: [{ text: systemInstruction }]
          },
          temperature: 0.3
        }
      });

      const text = response.text || "I found relevant government schemes matching your request. Please review the details below.";

      return res.json({
        response: text,
        hasApiKey: true,
        modelUsed: 'gemini-3.8-flash'
      });
    } catch (err: any) {
      console.error("Gemini API error:", err);
      return res.json({
        response: null,
        hasApiKey: true,
        error: err.message,
        fallbackReason: "GEMINI_ERROR"
      });
    }
  });

  // Setup Vite middleware in dev mode, static serving in prod
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GovGuide Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
