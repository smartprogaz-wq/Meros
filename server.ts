import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  type AuthenticatedRequest,
  hashSecret,
  isAdminPasscodeConfigured,
  requireAdmin,
  requireAuth,
  signToken,
  verifyAdminPasscode,
  verifySecret,
} from './server/auth.ts';
import {
  db,
  type GhazalRow,
  type HistoricalFigureRow,
  initDatabase,
  UPLOAD_DIR,
} from './server/db.ts';

initDatabase();

const app = express();
const PORT = 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '15mb' }));

function getSiteSettingsMap(): Record<string, string> {
  const rows = db.prepare('SELECT key, value FROM site_settings').all() as Array<{
    key: string;
    value: string;
  }>;
  const result: Record<string, string> = {};
  for (const row of rows) {
    result[row.key] = row.value;
  }
  return result;
}

function serializeFigure(row: HistoricalFigureRow) {
  let famousWorks = [];
  let achievements = [];
  let infoFacts = [];
  try {
    famousWorks = JSON.parse(row.famous_works_json || '[]');
  } catch {
    famousWorks = [];
  }
  try {
    achievements = JSON.parse(row.achievements_json || '[]');
  } catch {
    achievements = [];
  }
  try {
    infoFacts = JSON.parse(row.info_facts_json || '[]');
  } catch {
    infoFacts = [];
  }

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    roleType: row.role_type,
    birthYear: row.birth_year,
    deathYear: row.death_year,
    yearsDisplay: row.years_display,
    stateName: row.state_name,
    reignPeriod: row.reign_period,
    portraitUrl: row.portrait_url,
    shortBio: row.short_bio,
    lifeContent: row.life_content,
    worksOrActivityTitle: row.works_or_activity_title,
    worksOrActivityContent: row.works_or_activity_content,
    famousWorks,
    achievements,
    infoFacts,
    sortOrder: row.sort_order,
    isFeaturedHome: row.is_featured_home === 1,
  };
}

function serializeGhazal(row: GhazalRow) {
  return {
    id: row.id,
    number: row.number,
    title: row.title,
    category: row.category,
    excerpt: row.excerpt,
    fullText: row.full_text,
    commentary: row.commentary,
    authorId: row.author_id,
    createdAt: row.created_at,
  };
}

function sanitizeImageUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/api/uploads/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/['‘’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `siymo-${Date.now()}`;
}

// ---------- AUTH ROUTES ----------

app.post('/api/auth/register', (req: Request, res: Response) => {
  try {
    const fullName = String(req.body?.fullName || '').trim();
    const username = String(req.body?.username || '').trim().toLowerCase();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const securityQuestion = String(req.body?.securityQuestion || '').trim();
    const securityAnswer = String(req.body?.securityAnswer || '').trim().toLowerCase();

    if (fullName.length < 2 || username.length < 3 || !email.includes('@') || password.length < 6) {
      res.status(400).json({
        error: 'Barcha maydonlarni to‘g‘ri to‘ldiring (parol kamida 6 ta belgi bo‘lishi kerak).',
      });
      return;
    }

    if (!/^[a-z0-9_.-]{3,32}$/.test(username)) {
      res.status(400).json({
        error: 'Login faqat lotin harflari, raqamlar va _ . - belgilaridan iborat bo‘lishi kerak.',
      });
      return;
    }

    if (securityQuestion.length < 4 || securityAnswer.length < 2) {
      res.status(400).json({
        error: 'Parolni tiklash uchun maxfiy savol va javobni kiriting.',
      });
      return;
    }

    const existing = db
      .prepare('SELECT id FROM users WHERE username = ? OR email = ?')
      .get(username, email);
    if (existing) {
      res.status(409).json({ error: 'Ushbu login yoki elektron pochta allaqachon ro‘yxatdan o‘tgan.' });
      return;
    }

    const passwordHash = hashSecret(password);
    const answerHash = hashSecret(securityAnswer);

    const result = db
      .prepare(
        `INSERT INTO users (full_name, username, email, password_hash, security_question, security_answer_hash, role, is_active, bio)
         VALUES (?, ?, ?, ?, ?, ?, 'user', 1, '')`
      )
      .run(fullName, username, email, passwordHash, securityQuestion, answerHash);

    const userId = Number(result.lastInsertRowid);
    const token = signToken({ sub: userId, role: 'user', username });

    res.status(201).json({
      token,
      user: {
        id: userId,
        fullName,
        username,
        email,
        role: 'user',
        bio: '',
        createdAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Ro‘yxatdan o‘tishda xatolik yuz berdi.' });
  }
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  try {
    const identifier = String(req.body?.identifier || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!identifier || !password) {
      res.status(400).json({ error: 'Login (yoki email) va parolni kiriting.' });
      return;
    }

    const user = db
      .prepare(
        'SELECT id, full_name, username, email, password_hash, role, is_active, bio, created_at FROM users WHERE username = ? OR email = ?'
      )
      .get(identifier, identifier) as
      | {
          id: number;
          full_name: string;
          username: string;
          email: string;
          password_hash: string;
          role: string;
          is_active: number;
          bio: string;
          created_at: string;
        }
      | undefined;

    if (!user || !verifySecret(password, user.password_hash)) {
      res.status(401).json({ error: 'Login yoki parol noto‘g‘ri.' });
      return;
    }

    if (user.is_active !== 1) {
      res.status(403).json({ error: 'Ushbu hisob administrator tomonidan vaqtincha bloklangan.' });
      return;
    }

    const token = signToken({ sub: user.id, role: 'user', username: user.username });
    res.json({
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        username: user.username,
        email: user.email,
        role: user.role,
        bio: user.bio,
        createdAt: user.created_at,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Tizimga kirishda xatolik yuz berdi.' });
  }
});

app.post('/api/auth/forgot-password/lookup', (req: Request, res: Response) => {
  const identifier = String(req.body?.identifier || '').trim().toLowerCase();
  if (!identifier) {
    res.status(400).json({ error: 'Login yoki email manzilini kiriting.' });
    return;
  }

  const user = db
    .prepare('SELECT id, security_question FROM users WHERE username = ? OR email = ?')
    .get(identifier, identifier) as { id: number; security_question: string } | undefined;

  if (!user) {
    res.status(404).json({ error: 'Bunday login yoki email topilmadi.' });
    return;
  }

  res.json({ securityQuestion: user.security_question });
});

app.post('/api/auth/forgot-password/reset', (req: Request, res: Response) => {
  const identifier = String(req.body?.identifier || '').trim().toLowerCase();
  const securityAnswer = String(req.body?.securityAnswer || '').trim().toLowerCase();
  const newPassword = String(req.body?.newPassword || '');

  if (!identifier || !securityAnswer || newPassword.length < 6) {
    res.status(400).json({ error: 'Maxfiy javob va kamida 6 belgili yangi parolni kiriting.' });
    return;
  }

  const user = db
    .prepare('SELECT id, security_answer_hash FROM users WHERE username = ? OR email = ?')
    .get(identifier, identifier) as { id: number; security_answer_hash: string } | undefined;

  if (!user || !verifySecret(securityAnswer, user.security_answer_hash)) {
    res.status(401).json({ error: 'Maxfiy savol javobi noto‘g‘ri.' });
    return;
  }

  const newHash = hashSecret(newPassword);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, user.id);

  res.json({ success: true, message: 'Parolingiz muvaffaqiyatli yangilandi. Endi tizimga kirishingiz mumkin.' });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = Number(req.auth?.sub);
  const user = db
    .prepare('SELECT id, full_name, username, email, role, bio, created_at FROM users WHERE id = ?')
    .get(userId) as
    | {
        id: number;
        full_name: string;
        username: string;
        email: string;
        role: string;
        bio: string;
        created_at: string;
      }
    | undefined;

  if (!user) {
    res.status(404).json({ error: 'Foydalanuvchi topilmadi.' });
    return;
  }

  res.json({
    user: {
      id: user.id,
      fullName: user.full_name,
      username: user.username,
      email: user.email,
      role: user.role,
      bio: user.bio,
      createdAt: user.created_at,
    },
  });
});

app.patch('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = Number(req.auth?.sub);
  const fullName = String(req.body?.fullName || '').trim();
  const bio = String(req.body?.bio || '').trim();
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');

  const user = db
    .prepare('SELECT id, full_name, username, email, password_hash, role, bio, created_at FROM users WHERE id = ?')
    .get(userId) as
    | {
        id: number;
        full_name: string;
        username: string;
        email: string;
        password_hash: string;
        role: string;
        bio: string;
        created_at: string;
      }
    | undefined;

  if (!user) {
    res.status(404).json({ error: 'Foydalanuvchi topilmadi.' });
    return;
  }

  let nextPasswordHash = user.password_hash;
  if (newPassword) {
    if (newPassword.length < 6) {
      res.status(400).json({ error: 'Yangi parol kamida 6 ta belgidan iborat bo‘lishi kerak.' });
      return;
    }
    if (!verifySecret(currentPassword, user.password_hash)) {
      res.status(401).json({ error: 'Joriy parol noto‘g‘ri.' });
      return;
    }
    nextPasswordHash = hashSecret(newPassword);
  }

  const nextName = fullName.length >= 2 ? fullName : user.full_name;
  db.prepare('UPDATE users SET full_name = ?, bio = ?, password_hash = ? WHERE id = ?').run(
    nextName,
    bio.slice(0, 300),
    nextPasswordHash,
    userId
  );

  res.json({
    user: {
      id: user.id,
      fullName: nextName,
      username: user.username,
      email: user.email,
      role: user.role,
      bio: bio.slice(0, 300),
      createdAt: user.created_at,
    },
  });
});

// ---------- PUBLIC SITE INFO (FOR LOGIN SCREEN BRANDING) ----------

app.get('/api/site-meta', (_req: Request, res: Response) => {
  res.json({ settings: getSiteSettingsMap() });
});

// ---------- AUTHENTICATED CONTENT ROUTES ----------

app.get('/api/bootstrap', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = Number(req.auth?.sub);
  const figures = (
    db.prepare('SELECT * FROM historical_figures ORDER BY sort_order ASC, name ASC').all() as HistoricalFigureRow[]
  ).map(serializeFigure);

  const ghazals = (
    db.prepare('SELECT * FROM ghazals ORDER BY number ASC, id ASC').all() as GhazalRow[]
  ).map(serializeGhazal);

  const favRows = db
    .prepare('SELECT item_type, item_id FROM favorites WHERE user_id = ?')
    .all(userId) as Array<{ item_type: 'figure' | 'ghazal'; item_id: string }>;

  res.json({
    settings: getSiteSettingsMap(),
    figures,
    ghazals,
    favorites: {
      figures: favRows.filter((r) => r.item_type === 'figure').map((r) => r.item_id),
      ghazals: favRows.filter((r) => r.item_type === 'ghazal').map((r) => Number(r.item_id)),
    },
  });
});

app.post('/api/favorites/toggle', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = Number(req.auth?.sub);
  const itemType = req.body?.itemType === 'ghazal' ? 'ghazal' : req.body?.itemType === 'figure' ? 'figure' : null;
  const itemId = String(req.body?.itemId ?? '').trim();

  if (!itemType || !itemId) {
    res.status(400).json({ error: 'Noto‘g‘ri so‘rov.' });
    return;
  }

  const existing = db
    .prepare('SELECT id FROM favorites WHERE user_id = ? AND item_type = ? AND item_id = ?')
    .get(userId, itemType, itemId) as { id: number } | undefined;

  if (existing) {
    db.prepare('DELETE FROM favorites WHERE id = ?').run(existing.id);
    res.json({ saved: false });
  } else {
    db.prepare('INSERT INTO favorites (user_id, item_type, item_id) VALUES (?, ?, ?)').run(
      userId,
      itemType,
      itemId
    );
    res.json({ saved: true });
  }
});

// ---------- AI HISTORICAL ASSISTANT (GEMINI) ----------

app.post('/api/ai/ask', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const figureId = String(req.body?.figureId || '').trim();
    const question = String(req.body?.question || '').trim();

    if (!figureId || !question) {
      res.status(400).json({ error: 'Tarixiy shaxs va savol kiritilishi shart.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'AI xizmati uchun GEMINI_API_KEY sozlanmagan. Iltimos, Settings > Secrets bo‘limida kalitni tekshiring.',
      });
      return;
    }

    const figure = db
      .prepare('SELECT * FROM historical_figures WHERE id = ?')
      .get(figureId) as HistoricalFigureRow | undefined;

    if (!figure) {
      res.status(404).json({ error: 'Tarixiy shaxs topilmadi.' });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contextSummary = [
      `Shaxs: ${figure.name} (${figure.years_display})`,
      `Davlat: ${figure.state_name}`,
      `Hukmronlik / faoliyat davri: ${figure.reign_period}`,
      `Qisqacha: ${figure.short_bio}`,
      `Hayoti: ${figure.life_content}`,
      `${figure.works_or_activity_title}: ${figure.works_or_activity_content}`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Foydalanuvchi savoli: ${question}`,
      config: {
        systemInstruction: `Sen TARIX ILM platformasining tarixiy ilmiy AI yordamchisisiz. Foydalanuvchiga faqat o‘zbek tilida, aniq, akademik, samimiy va tushunarli tarzda javob ber. Javobing ixcham (3–6 gap yoki aniq ro‘yxat) va tarixiy faktlarga tayangan bo‘lsin.\n\nHozirgi tanlangan tarixiy shaxs haqida asosiy ma’lumotlar:\n${contextSummary}`,
      },
    });

    res.json({ answer: response.text || 'Javob shakllantirib bo‘lmadi.' });
  } catch (err: unknown) {
    console.error('Gemini AI error:', err);
    const msg = err instanceof Error ? err.message : 'AI yordamchi bilan bog‘lanishda xatolik yuz berdi.';
    res.status(500).json({ error: msg });
  }
});

// ---------- UPLOADED IMAGES STATIC SERVING ----------

app.get('/api/uploads/:filename', (req: Request, res: Response) => {
  const filename = path.basename(String(req.params.filename || ''));
  if (!filename || !/^[a-zA-Z0-9._-]+$/.test(filename)) {
    res.status(400).send('Invalid filename');
    return;
  }
  const resolved = path.resolve(UPLOAD_DIR, filename);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).send('Not found');
    return;
  }
  res.sendFile(resolved);
});

// ---------- ADMIN AUTH & PANEL ROUTES ----------

app.get('/api/admin/status', (_req: Request, res: Response) => {
  res.json(isAdminPasscodeConfigured());
});

app.post('/api/admin/bootstrap', (req: Request, res: Response) => {
  const status = isAdminPasscodeConfigured();
  if (status.configured) {
    res.status(409).json({ error: 'Administrator paroli allaqachon o‘rnatilgan.' });
    return;
  }

  const passcode = String(req.body?.passcode || '').trim();
  if (passcode.length < 4) {
    res.status(400).json({ error: 'Administrator paroli kamida 4 ta belgidan iborat bo‘lishi kerak.' });
    return;
  }

  const passcodeHash = hashSecret(passcode);
  const insertResult = db
    .prepare('INSERT OR IGNORE INTO admin_config (id, passcode_hash) VALUES (1, ?)')
    .run(passcodeHash);

  if (insertResult.changes === 0) {
    res.status(409).json({ error: 'Administrator paroli allaqachon o‘rnatilgan.' });
    return;
  }

  const adminToken = signToken({ sub: 'admin', role: 'admin', username: 'admin' }, 60 * 60 * 12);
  res.status(201).json({ adminToken });
});

app.post('/api/admin/login', (req: Request, res: Response) => {
  const status = isAdminPasscodeConfigured();
  if (!status.configured) {
    res.status(400).json({ error: 'Administrator paroli hali o‘rnatilmagan.' });
    return;
  }

  const passcode = String(req.body?.passcode || '').trim();
  if (!passcode || !verifyAdminPasscode(passcode)) {
    res.status(401).json({ error: 'Administrator paroli noto‘g‘ri.' });
    return;
  }

  const adminToken = signToken({ sub: 'admin', role: 'admin', username: 'admin' }, 60 * 60 * 12);
  res.json({ adminToken });
});

app.post('/api/admin/passcode', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const status = isAdminPasscodeConfigured();
  if (status.envManaged) {
    res.status(400).json({
      error: 'Administrator paroli server muhit o‘zgaruvchisi (ADMIN_PASSCODE) orqali boshqarilmoqda.',
    });
    return;
  }

  const newPasscode = String(req.body?.newPasscode || '').trim();
  if (newPasscode.length < 4) {
    res.status(400).json({ error: 'Yangi parol kamida 4 ta belgidan iborat bo‘lishi kerak.' });
    return;
  }

  const hash = hashSecret(newPasscode);
  db.prepare(
    `INSERT INTO admin_config (id, passcode_hash, updated_at) VALUES (1, ?, datetime('now'))
     ON CONFLICT(id) DO UPDATE SET passcode_hash = excluded.passcode_hash, updated_at = datetime('now')`
  ).run(hash);

  res.json({ success: true });
});

app.post('/api/admin/upload', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  try {
    const mimeType = String(req.body?.mimeType || '').toLowerCase();
    const dataBase64 = String(req.body?.dataBase64 || '');

    const allowedExt: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
    };

    const ext = allowedExt[mimeType];
    if (!ext || !dataBase64) {
      res.status(400).json({ error: 'Faqat JPG, PNG yoki WEBP formatidagi rasmlar qabul qilinadi.' });
      return;
    }

    const cleanBase64 = dataBase64.includes(',') ? dataBase64.split(',')[1] || '' : dataBase64;
    const buffer = Buffer.from(cleanBase64, 'base64');

    if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
      res.status(400).json({ error: 'Rasm hajmi 8 MB dan oshmasligi kerak.' });
      return;
    }

    // Verify magic bytes
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isPng =
      buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    const isWebp =
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';

    if ((ext === '.jpg' && !isJpeg) || (ext === '.png' && !isPng) || (ext === '.webp' && !isWebp)) {
      res.status(400).json({ error: 'Rasm fayli formati haqiqiy rasmga mos kelmadi.' });
      return;
    }

    const filename = `${crypto.randomUUID()}${ext}`;
    const targetPath = path.resolve(UPLOAD_DIR, filename);
    if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'Noto‘g‘ri fayl yo‘li.' });
      return;
    }

    fs.writeFileSync(targetPath, buffer);
    res.json({ url: `/api/uploads/${filename}` });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Rasmni saqlashda xatolik yuz berdi.' });
  }
});

// Admin Figures CRUD
app.post('/api/admin/figures', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  try {
    const name = String(req.body?.name || '').trim();
    if (name.length < 2) {
      res.status(400).json({ error: 'Shaxs ismi kiritilishi shart.' });
      return;
    }

    const roleType = req.body?.roleType === 'poet' ? 'poet' : 'ruler';
    const birthYear = String(req.body?.birthYear || '').trim();
    const deathYear = String(req.body?.deathYear || '').trim();
    const yearsDisplay =
      String(req.body?.yearsDisplay || '').trim() ||
      (birthYear && deathYear ? `${birthYear}–${deathYear}` : birthYear || 'Noma’lum');
    const stateName = String(req.body?.stateName || '').trim() || 'Temuriylar davlati';
    const reignPeriod = String(req.body?.reignPeriod || '').trim() || yearsDisplay;
    const portraitUrl =
      sanitizeImageUrl(String(req.body?.portraitUrl || '')) ||
      '/src/assets/images/amir_temur_portrait_1795755706129.jpg';
    const shortBio = String(req.body?.shortBio || '').trim();
    const lifeContent = String(req.body?.lifeContent || '').trim();
    const worksOrActivityTitle =
      String(req.body?.worksOrActivityTitle || '').trim() ||
      (roleType === 'poet' ? 'Asarlari' : 'Faoliyati');
    const worksOrActivityContent = String(req.body?.worksOrActivityContent || '').trim();
    const famousWorks = Array.isArray(req.body?.famousWorks) ? req.body.famousWorks : [];
    const achievements = Array.isArray(req.body?.achievements) ? req.body.achievements : [];
    const infoFacts = Array.isArray(req.body?.infoFacts) ? req.body.infoFacts : [];
    const isFeaturedHome = req.body?.isFeaturedHome ? 1 : 0;

    let id = slugify(name);
    const existing = db.prepare('SELECT id FROM historical_figures WHERE id = ?').get(id);
    if (existing) {
      id = `${id}-${Date.now().toString().slice(-4)}`;
    }

    const maxOrder = db
      .prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM historical_figures')
      .get() as { m: number };

    if (isFeaturedHome === 1) {
      db.prepare('UPDATE historical_figures SET is_featured_home = 0').run();
    }

    db.prepare(
      `INSERT INTO historical_figures (
        id, slug, name, role_type, birth_year, death_year, years_display,
        state_name, reign_period, portrait_url, short_bio, life_content,
        works_or_activity_title, works_or_activity_content,
        famous_works_json, achievements_json, info_facts_json, sort_order, is_featured_home
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      id,
      name,
      roleType,
      birthYear,
      deathYear,
      yearsDisplay,
      stateName,
      reignPeriod,
      portraitUrl,
      shortBio,
      lifeContent,
      worksOrActivityTitle,
      worksOrActivityContent,
      JSON.stringify(famousWorks),
      JSON.stringify(achievements),
      JSON.stringify(infoFacts),
      maxOrder.m + 1,
      isFeaturedHome
    );

    const created = db
      .prepare('SELECT * FROM historical_figures WHERE id = ?')
      .get(id) as HistoricalFigureRow;
    res.status(201).json({ figure: serializeFigure(created) });
  } catch (err) {
    console.error('Create figure error:', err);
    res.status(500).json({ error: 'Tarixiy shaxs qo‘shishda xatolik yuz berdi.' });
  }
});

app.put('/api/admin/figures/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id || '').trim();
  const existing = db
    .prepare('SELECT * FROM historical_figures WHERE id = ?')
    .get(id) as HistoricalFigureRow | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Tarixiy shaxs topilmadi.' });
    return;
  }

  const name = String(req.body?.name ?? existing.name).trim();
  const roleType = req.body?.roleType === 'poet' ? 'poet' : req.body?.roleType === 'ruler' ? 'ruler' : existing.role_type;
  const birthYear = String(req.body?.birthYear ?? existing.birth_year).trim();
  const deathYear = String(req.body?.deathYear ?? existing.death_year).trim();
  const yearsDisplay = String(req.body?.yearsDisplay ?? existing.years_display).trim();
  const stateName = String(req.body?.stateName ?? existing.state_name).trim();
  const reignPeriod = String(req.body?.reignPeriod ?? existing.reign_period).trim();
  const sanitizedPortrait = req.body?.portraitUrl ? sanitizeImageUrl(String(req.body.portraitUrl)) : '';
  const portraitUrl = sanitizedPortrait || existing.portrait_url;
  const shortBio = String(req.body?.shortBio ?? existing.short_bio).trim();
  const lifeContent = String(req.body?.lifeContent ?? existing.life_content).trim();
  const worksOrActivityTitle = String(
    req.body?.worksOrActivityTitle ?? existing.works_or_activity_title
  ).trim();
  const worksOrActivityContent = String(
    req.body?.worksOrActivityContent ?? existing.works_or_activity_content
  ).trim();

  const famousWorksJson = Array.isArray(req.body?.famousWorks)
    ? JSON.stringify(req.body.famousWorks)
    : existing.famous_works_json;
  const achievementsJson = Array.isArray(req.body?.achievements)
    ? JSON.stringify(req.body.achievements)
    : existing.achievements_json;
  const infoFactsJson = Array.isArray(req.body?.infoFacts)
    ? JSON.stringify(req.body.infoFacts)
    : existing.info_facts_json;

  const isFeaturedHome =
    typeof req.body?.isFeaturedHome === 'boolean'
      ? req.body.isFeaturedHome
        ? 1
        : 0
      : existing.is_featured_home;

  if (isFeaturedHome === 1) {
    db.prepare('UPDATE historical_figures SET is_featured_home = 0').run();
  }

  db.prepare(
    `UPDATE historical_figures SET
      name = ?, role_type = ?, birth_year = ?, death_year = ?, years_display = ?,
      state_name = ?, reign_period = ?, portrait_url = ?, short_bio = ?, life_content = ?,
      works_or_activity_title = ?, works_or_activity_content = ?,
      famous_works_json = ?, achievements_json = ?, info_facts_json = ?, is_featured_home = ?
     WHERE id = ?`
  ).run(
    name,
    roleType,
    birthYear,
    deathYear,
    yearsDisplay,
    stateName,
    reignPeriod,
    portraitUrl,
    shortBio,
    lifeContent,
    worksOrActivityTitle,
    worksOrActivityContent,
    famousWorksJson,
    achievementsJson,
    infoFactsJson,
    isFeaturedHome,
    id
  );

  const updated = db
    .prepare('SELECT * FROM historical_figures WHERE id = ?')
    .get(id) as HistoricalFigureRow;
  res.json({ figure: serializeFigure(updated) });
});

app.delete('/api/admin/figures/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id || '').trim();
  const result = db.prepare('DELETE FROM historical_figures WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Tarixiy shaxs topilmadi.' });
    return;
  }
  db.prepare("DELETE FROM favorites WHERE item_type = 'figure' AND item_id = ?").run(id);
  res.json({ success: true });
});

// Admin Ghazals CRUD
app.post('/api/admin/ghazals', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const title = String(req.body?.title || '').trim();
  const category = String(req.body?.category || 'Mashhur').trim();
  const excerpt = String(req.body?.excerpt || '').trim();
  const fullText = String(req.body?.fullText || '').trim();
  const commentary = String(req.body?.commentary || '').trim();
  const numberInput = Number(req.body?.number);

  if (!title || !excerpt || !fullText) {
    res.status(400).json({ error: 'G‘azal nomi, parchasi va to‘liq matni kiritilishi shart.' });
    return;
  }

  const maxNum = db.prepare('SELECT COALESCE(MAX(number), 0) as m FROM ghazals').get() as { m: number };
  const number = Number.isFinite(numberInput) && numberInput > 0 ? numberInput : maxNum.m + 1;

  const info = db
    .prepare(
      `INSERT INTO ghazals (number, title, category, excerpt, full_text, commentary, author_id)
       VALUES (?, ?, ?, ?, ?, ?, 'alisher-navoiy')`
    )
    .run(number, title, category, excerpt, fullText, commentary);

  const row = db.prepare('SELECT * FROM ghazals WHERE id = ?').get(info.lastInsertRowid) as GhazalRow;
  res.status(201).json({ ghazal: serializeGhazal(row) });
});

app.put('/api/admin/ghazals/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM ghazals WHERE id = ?').get(id) as GhazalRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'G‘azal topilmadi.' });
    return;
  }

  const number = Number(req.body?.number) > 0 ? Number(req.body.number) : existing.number;
  const title = String(req.body?.title ?? existing.title).trim();
  const category = String(req.body?.category ?? existing.category).trim();
  const excerpt = String(req.body?.excerpt ?? existing.excerpt).trim();
  const fullText = String(req.body?.fullText ?? existing.full_text).trim();
  const commentary = String(req.body?.commentary ?? existing.commentary).trim();

  db.prepare(
    'UPDATE ghazals SET number = ?, title = ?, category = ?, excerpt = ?, full_text = ?, commentary = ? WHERE id = ?'
  ).run(number, title, category, excerpt, fullText, commentary, id);

  const updated = db.prepare('SELECT * FROM ghazals WHERE id = ?').get(id) as GhazalRow;
  res.json({ ghazal: serializeGhazal(updated) });
});

app.delete('/api/admin/ghazals/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM ghazals WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'G‘azal topilmadi.' });
    return;
  }
  db.prepare("DELETE FROM favorites WHERE item_type = 'ghazal' AND item_id = ?").run(String(id));
  res.json({ success: true });
});

// Admin Users Management
app.get('/api/admin/users', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
  const users = db
    .prepare(
      'SELECT id, full_name, username, email, role, is_active, bio, created_at FROM users ORDER BY id DESC'
    )
    .all() as Array<{
    id: number;
    full_name: string;
    username: string;
    email: string;
    role: string;
    is_active: number;
    bio: string;
    created_at: string;
  }>;

  res.json({
    users: users.map((u) => ({
      id: u.id,
      fullName: u.full_name,
      username: u.username,
      email: u.email,
      role: u.role,
      isActive: u.is_active === 1,
      bio: u.bio,
      createdAt: u.created_at,
    })),
  });
});

app.patch('/api/admin/users/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as
    | { id: number; full_name: string; is_active: number; role: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Foydalanuvchi topilmadi.' });
    return;
  }

  const isActive = typeof req.body?.isActive === 'boolean' ? (req.body.isActive ? 1 : 0) : existing.is_active;
  const fullName = req.body?.fullName ? String(req.body.fullName).trim() : existing.full_name;
  const role = req.body?.role === 'moderator' ? 'moderator' : req.body?.role === 'user' ? 'user' : existing.role;

  db.prepare('UPDATE users SET is_active = ?, full_name = ?, role = ? WHERE id = ?').run(
    isActive,
    fullName,
    role,
    id
  );

  res.json({ success: true });
});

app.delete('/api/admin/users/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Foydalanuvchi topilmadi.' });
    return;
  }
  res.json({ success: true });
});

// Admin Site Settings
app.put('/api/admin/settings', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const updates = req.body?.settings;
  if (!updates || typeof updates !== 'object') {
    res.status(400).json({ error: 'Sozlamalar ma’lumotlari noto‘g‘ri.' });
    return;
  }

  const allowedKeys = new Set([
    'site_name',
    'site_tagline',
    'home_section_title',
    'rulers_section_title',
    'ghazals_section_title',
    'footer_note',
  ]);

  const upsert = db.prepare(
    'INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );

  for (const [k, v] of Object.entries(updates)) {
    if (allowedKeys.has(k) && typeof v === 'string') {
      upsert.run(k, v.trim());
    }
  }

  res.json({ settings: getSiteSettingsMap() });
});

// ---------- VITE / STATIC PRODUCTION SETUP ----------

async function startServer(): Promise<void> {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TARIX ILM server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
