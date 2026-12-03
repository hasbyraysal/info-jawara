
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const API_URL =
  "https://script.google.com/macros/s/AKfycbxdmv6R6WrZQTmseSOKQAdAAWCfqrxoGq49QOayiTbFI9dR9ChGYwtNfxFNRmReLl81xw/exec";

const LOGO = "/logo-info-jawara-transparan.png";

type Article = {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: string;
  content: string;
  image_url: string;
  author: string;
  published_at: string | null;
};

const categories = [
  "Jepara", "Kudus", "Pati", "Demak", "Nasional",
  "Jawa Tengah", "Peristiwa", "Ekonomi", "Pendidikan",
  "Olahraga", "UMKM", "Rembang"
];

const slugify = (value: string) =>
  value.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

async function apiPost(data: Record<string, unknown>) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify(data)
  });

  return response.json();
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = String(reader.result);
      resolve(result.split(",")[1]);
    };

    reader.onerror = () => reject(new Error("Gagal membaca foto"));

    reader.readAsDataURL(file);
  });
}

export default function Admin() {
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);
  const [articles, setArticles] = useState<Article[]>([]);

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Jepara");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [preview, setPreview] = useState("");
  const [author, setAuthor] = useState("Admin Info Jawara");
  const [status, setStatus] = useState("draft");

  useEffect(() => {
    const saved = localStorage.getItem("jawara_admin_token");
    if (saved) setToken(saved);
    setReady(true);
  }, []);

  async function load() {
    try {
      const response = await fetch(API_URL, {
        cache: "no-store"
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Gagal mengambil berita");
      }

      setArticles(result.articles || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat berita"
      );
    }
  }

  useEffect(() => {
    if (token) load();
  }, [token]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const result = await apiPost({
        action: "login",
        password
      });

      if (!result.success) {
        throw new Error(result.message || "Login gagal");
      }

      localStorage.setItem("jawara_admin_token", result.token);
      setToken(result.token);
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal");
    }

    setBusy(false);
  }

  function reset() {
    setEditing(null);
    setTitle("");
    setCategory("Jepara");
    setContent("");
    setImage("");
    setPreview("");
    setAuthor("Admin Info Jawara");
    setStatus("draft");
  }

  async function handleImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Pilih file gambar yang benar.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran foto maksimal 5 MB.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const base64 = await fileToBase64(file);

      const result = await apiPost({
        action: "uploadImage",
        token,
        fileName: file.name,
        mimeType: file.type,
        base64
      });

      if (!result.success) {
        throw new Error(result.message || "Upload foto gagal");
      }

      const imageUrl = result.image_url || result.url;

      if (!imageUrl) {
        throw new Error("Server tidak mengembalikan URL foto.");
      }

      setImage(imageUrl);
      setPreview(imageUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengunggah foto"
      );
    }

    setUploading(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const article = {
        title,
        slug: slugify(title),
        category,
        content,
        image_url: image,
        author,
        status
      };

      const result = await apiPost({
        action: editing ? "update" : "create",
        token,
        id: editing,
        article
      });

      if (!result.success) {
        throw new Error(result.message || "Gagal menyimpan berita");
      }

      reset();
      await load();
      alert("Berita berhasil disimpan");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan berita"
      );
    }

    setBusy(false);
  }

  function edit(article: Article) {
    setEditing(article.id);
    setTitle(article.title || "");
    setCategory(article.category || "Jepara");
    setContent(article.content || "");
    setImage(article.image_url || "");
    setPreview(article.image_url || "");
    setAuthor(article.author || "Admin Info Jawara");
    setStatus(article.status || "draft");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(id: string) {
    if (!confirm("Yakin ingin menghapus berita ini?")) return;

    setBusy(true);
    setError("");

    try {
      const result = await apiPost({
        action: "delete",
        token,
        id
      });

      if (!result.success) {
        throw new Error(result.message || "Gagal menghapus berita");
      }

      await load();
      alert("Berita berhasil dihapus");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menghapus berita"
      );
    }

    setBusy(false);
  }

  function logout() {
    localStorage.removeItem("jawara_admin_token");
    setToken("");
    setArticles([]);
    reset();
  }

  if (!ready) {
    return <main className="admin-wrap">Memuat...</main>;
  }

  if (!token) {
    return (
      <main className="admin-wrap">
        <form className="admin-card login" onSubmit={login}>
          <Link href="/" className="back">
            ← Lihat website
          </Link>

          <div className="brand">
            <img src={LOGO} alt="Logo Info Jawara" className="brand-logo" />
            <span>
              INFO <b>JAWARA</b>
              <small>ADMINISTRATOR</small>
            </span>
          </div>

          <h1>Masuk Dashboard</h1>
          <p>Masukkan password admin Info Jawara.</p>

          <label>Password admin</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          {error && <p className="error">{error}</p>}

          <button className="primary full" disabled={busy}>
            {busy ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <header className="dash-head">
        <Link href="/" className="brand">
          <img src={LOGO} alt="Logo Info Jawara" className="brand-logo" />
          <span>
            INFO <b>JAWARA</b>
            <small>DASHBOARD REDAKSI</small>
          </span>
        </Link>

        <button className="outline" onClick={logout}>
          Keluar
        </button>
      </header>

      <div className="dash-grid">
        <section className="editor">
          <div className="section-head">
            <div>
              <p className="eyebrow red">RUANG REDAKSI</p>
              <h1>{editing ? "Edit Berita" : "Tulis Berita"}</h1>
            </div>
          </div>

          <form onSubmit={save}>
            <label>Judul berita</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              placeholder="Masukkan judul berita"
            />

            <label>Kategori</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              {categories.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <label>Isi berita</label>
            <textarea
              rows={12}
              value={content}
              onChange={e => setContent(e.target.value)}
              required
              placeholder="Tulis isi berita di sini"
            />

            <label>Foto berita</label>
            <label className="upload-area">
              {uploading ? "Sedang mengunggah foto..." : "Pilih foto dari perangkat"}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading || busy}
                style={{ display: "none" }}
              />
            </label>

            {preview && (
              <img
                src={preview}
                alt="Pratinjau foto berita"
                className="image-preview"
              />
            )}

            {image && (
              <p className="muted">Foto sudah dipilih untuk berita ini.</p>
            )}

            <label>Nama penulis</label>
            <input
              value={author}
              onChange={e => setAuthor(e.target.value)}
            />

            <label>Status publikasi</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
            >
              <option value="draft">Simpan sebagai draft</option>
              <option value="published">Terbitkan sekarang</option>
            </select>

            {error && <p className="error">{error}</p>}

            <div className="actions">
              <button
                className="primary"
                disabled={busy || uploading}
              >
                {busy
                  ? "Menyimpan..."
                  : editing
                    ? "Simpan Perubahan"
                    : "Simpan Berita"}
              </button>

              {editing && (
                <button
                  type="button"
                  className="outline"
                  onClick={reset}
                >
                  Batal edit
                </button>
              )}
            </div>
          </form>
        </section>

        <aside className="article-list">
          <div className="section-head">
            <div>
              <p className="eyebrow red">ARSIP</p>
              <h2>Daftar Berita Terbit</h2>
            </div>
            <b>{articles.length}</b>
          </div>

          {articles.map(article => (
            <div className="admin-item" key={article.id}>
              <div>
                <b>{article.title}</b>
                <small>{article.category} · Terbit</small>
              </div>

              <div className="item-actions">
                <button onClick={() => edit(article)}>Edit</button>
                <button
                  className="delete"
                  onClick={() => remove(article.id)}
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}

          {!articles.length && (
            <p className="muted">Belum ada berita terbit.</p>
          )}
        </aside>
      </div>
    </main>
  );
}

