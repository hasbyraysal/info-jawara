
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

const API_URL =
  "https://script.google.com/macros/s/AKfycbxdmv6R6WrZQTmseSOKQAdAAWCfqrxoGq49QOayiTbFI9dR9ChGYwtNfxFNRmReLl81xw/exec";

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

export default function DetailBerita() {
  const router = useRouter();
  const { slug } = router.query;

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!router.isReady || !slug) return;

    async function loadArticle() {
      try {
        const response = await fetch(API_URL, {
          cache: "no-store",
        });

        const result = await response.json();

        if (!result.success) {
          throw new Error("Gagal mengambil berita");
        }

        const found = (result.articles || []).find(
          (item: Article) =>
            item.slug === slug && item.status === "published"
        );

        if (!found) {
          setError("Berita tidak ditemukan.");
        } else {
          setArticle(found);
        }
      } catch {
        setError("Berita gagal dimuat. Silakan coba kembali.");
      } finally {
        setLoading(false);
      }
    }

    loadArticle();
  }, [router.isReady, slug]);

  function shareWhatsApp() {
    const url = window.location.href;
    window.open(
      "https://wa.me/?text=" +
        encodeURIComponent(article?.title + " " + url),
      "_blank"
    );
  }

  function shareFacebook() {
    const url = window.location.href;
    window.open(
      "https://www.facebook.com/sharer/sharer.php?u=" +
        encodeURIComponent(url),
      "_blank"
    );
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert("Link berita berhasil disalin.");
    } catch {
      alert("Tidak dapat menyalin link. Silakan salin alamat halaman.");
    }
  }

  function formatDate(date: string | null) {
    if (!date) return "";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "";

    return parsed.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  if (loading) {
    return <main style={styles.message}>Memuat berita...</main>;
  }

  if (error || !article) {
    return (
      <main style={styles.message}>
        <h2>{error || "Berita tidak ditemukan."}</h2>
        <Link href="/">← Kembali ke halaman utama</Link>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <Link href="/" style={styles.brand}>
          INFO <b>JAWARA</b>
        </Link>
        <Link href="/" style={styles.back}>
          ← Beranda
        </Link>
      </header>

      <article style={styles.article}>
        <div style={styles.category}>{article.category}</div>

        <h1 style={styles.title}>{article.title}</h1>

        <div style={styles.meta}>
          Oleh {article.author || "Redaksi Info Jawara"}
          {article.published_at &&
            " · " + formatDate(article.published_at)}
        </div>

        {article.image_url && (
          <img
            src={article.image_url}
            alt={article.title}
            style={styles.photo}
          />
        )}

        <div style={styles.content}>
          {article.content.split(/\n+/).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <div style={styles.share}>
          <strong>Bagikan berita:</strong>

          <button onClick={shareWhatsApp} style={styles.whatsapp}>
            WhatsApp
          </button>

          <button onClick={shareFacebook} style={styles.facebook}>
            Facebook
          </button>

          <button onClick={copyLink} style={styles.copy}>
            Salin Link
          </button>
        </div>

        <Link href="/" style={styles.backBottom}>
          ← Kembali ke Berita Terbaru
        </Link>
      </article>

      <footer style={styles.footer}>
        © {new Date().getFullYear()} INFO JAWARA
      </footer>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    minHeight: "100vh",
    background: "#f5f6f8",
    color: "#222",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    background: "#fff",
    borderBottom: "3px solid #c82026",
    padding: "18px 5%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: {
    color: "#202124",
    fontSize: 20,
    textDecoration: "none",
  },
  back: {
    color: "#c82026",
    textDecoration: "none",
    fontWeight: "bold",
  },
  article: {
    maxWidth: 800,
    margin: "35px auto",
    padding: "30px 24px",
    background: "#fff",
    borderRadius: 10,
  },
  category: {
    color: "#c82026",
    fontWeight: "bold",
    textTransform: "uppercase",
    fontSize: 13,
  },
  title: {
    fontSize: 32,
    lineHeight: 1.3,
    margin: "12px 0",
  },
  meta: {
    color: "#777",
    fontSize: 13,
    marginBottom: 22,
  },
  photo: {
    width: "100%",
    height: "auto",
    borderRadius: 8,
    marginBottom: 22,
  },
  content: {
    fontSize: 17,
    lineHeight: 1.9,
    whiteSpace: "pre-wrap",
  },
  share: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
    borderTop: "1px solid #eee",
    paddingTop: 22,
    marginTop: 30,
  },
  whatsapp: {
    background: "#168b50",
    color: "#fff",
    border: 0,
    padding: "11px 15px",
    borderRadius: 5,
    cursor: "pointer",
  },
  facebook: {
    background: "#1877f2",
    color: "#fff",
    border: 0,
    padding: "11px 15px",
    borderRadius: 5,
    cursor: "pointer",
  },
  copy: {
    background: "#333",
    color: "#fff",
    border: 0,
    padding: "11px 15px",
    borderRadius: 5,
    cursor: "pointer",
  },
  backBottom: {
    display: "inline-block",
    marginTop: 25,
    color: "#c82026",
    textDecoration: "none",
    fontWeight: "bold",
  },
  message: {
    padding: 40,
    textAlign: "center",
    fontFamily: "Arial, sans-serif",
  },
  footer: {
    background: "#202b3b",
    color: "#fff",
    textAlign: "center",
    padding: 25,
  },
};
