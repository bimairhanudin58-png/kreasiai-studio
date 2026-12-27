import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const port = Number(process.env.PORT || 3000);
const maxBodyBytes = 64 * 1024;

const blueprints = [
  ["Hook / Pembuka", "Mulai dengan pertanyaan atau gambaran yang membuat penonton penasaran."],
  ["Pengenalan", "Perkenalkan tokoh, tempat, dan konteks utama secara ringkas."],
  ["Perjalanan cerita", "Ceritakan perkembangan peristiwa secara runtut dan mudah diikuti."],
  ["Konflik / Momen utama", "Tampilkan tantangan atau fakta penting yang mengubah jalannya cerita."],
  ["Puncak cerita", "Bangun momen paling berkesan dengan narasi yang kuat."],
  ["Kesimpulan & ajakan", "Rangkum pesan utama dan tutup dengan ajakan yang relevan."]
];

function send(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify(data));
}

async function readJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (Buffer.byteLength(raw) > maxBodyBytes) {
      const error = new Error("Ukuran permintaan terlalu besar.");
      error.status = 413;
      throw error;
    }
  }
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    const error = new Error("Format JSON tidak valid.");
    error.status = 400;
    throw error;
  }
}

function cleanText(value, max = 1200) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function buildProject(input) {
  const topic = cleanText(input.topic, 500);
  if (topic.length < 3) {
    const error = new Error("Topik harus diisi minimal 3 karakter.");
    error.status = 400;
    throw error;
  }

  const style = cleanText(input.style, 60) || "3D Cartoon";
  const ratio = ["16:9", "9:16", "1:1"].includes(input.ratio) ? input.ratio : "16:9";
  const tone = cleanText(input.tone, 80) || "Menarik dan informatif";
  const duration = cleanText(input.duration, 40) || "3 menit";
  const language = cleanText(input.language, 40) || "Bahasa Indonesia";
  const scenes = blueprints.map(([title, guidance], index) => ({
    number: index + 1,
    title,
    narration: guidance + " Fokus pembahasan: " + topic + ".",
    visualPrompt: style + " style, " + title + ", topic: " + topic + ". " + tone +
      " mood, cinematic composition, consistent characters and environment, aspect ratio " + ratio + "."
  }));

  const intro = "Pernahkah kamu ingin mengetahui lebih jauh tentang " + topic + "? Mari kita ikuti ceritanya.";
  const outro = "Itulah rangkaian cerita tentang " + topic + ". Semoga memberi wawasan baru. Sampai jumpa di video berikutnya!";
  const script = topic.toUpperCase() + "\n\nPEMBUKA\n" + intro + "\n\n" +
    scenes.map(scene => scene.title.toUpperCase() + "\n" + scene.narration).join("\n\n") +
    "\n\nPENUTUP\n" + outro;

  return {
    mode: "demo",
    notice: "Ini draft otomatis berbasis template lokal, bukan hasil model AI.",
    title: topic,
    style, ratio, tone, duration, language,
    script,
    voiceover: [intro, ...scenes.map(scene => scene.narration), outro].join("\n\n"),
    scenes,
    createdAt: new Date().toISOString()
  };
}

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

async function serveStatic(req, res, pathname) {
  const requested = pathname === "/" ? "/index.html" : decodeURIComponent(pathname);
  const filePath = path.resolve(root, "." + requested);
  if (!filePath.startsWith(root + path.sep)) return send(res, 403, { error: "Akses ditolak." });
  try {
    const data = await readFile(filePath);
    res.writeHead(200, {
      "Content-Type": mime[path.extname(filePath)] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff"
    });
    res.end(data);
  } catch {
    send(res, 404, { error: "File tidak ditemukan." });
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (req.method === "GET" && url.pathname === "/api/health") {
      return send(res, 200, { ok: true, app: "KreasiAI Studio", mode: "demo", apiKeyRequired: false });
    }
    if (req.method === "POST" && ["/api/generate/script", "/api/generate/storyboard"].includes(url.pathname)) {
      const input = await readJson(req);
      const project = buildProject(input);
      if (url.pathname.endsWith("/script")) {
        return send(res, 200, { mode: project.mode, notice: project.notice, title: project.title, script: project.script, voiceover: project.voiceover });
      }
      return send(res, 200, { mode: project.mode, notice: project.notice, title: project.title, scenes: project.scenes });
    }
    if (url.pathname.startsWith("/api/")) return send(res, 404, { error: "Endpoint API tidak ditemukan." });
    if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { error: "Metode tidak didukung." });
    return serveStatic(req, res, url.pathname);
  } catch (error) {
    return send(res, error.status || 500, { error: error.message || "Terjadi kesalahan server." });
  }
});

server.listen(port, () => {
  console.log("KreasiAI Studio berjalan di http://localhost:" + port);
  console.log("Mode demo aktif — tidak membutuhkan API key.");
});
