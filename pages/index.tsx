
import { useEffect, useState } from "react";
import Link from "next/link";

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

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadNews() {
      try {
        const response = await fetch(API_URL, {
          cache: "no-store",
        });

        const result = await response.json();

        if (!result.success) {
          throw new Error("Gagal mengambil berita");
        }

        const published = (result.articles || []).filter(
          (article: Article) => article.status === "published"
        );

        setArticles(published);
      } catch {
        setError("Berita belum dapat dimuat. Silakan coba kembali.");
      } finally {
        setLoading(false);
      }
    }

    loadNews();
  }, []);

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

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <Link href="/" style={styles.brand}>
            <img src={LOGO} alt="Info Jawara" style={styles.logo} />
            <span>
              <strong>INFO JAWARA</strong>
              <small style={styles.tagline}>
                KABAR JAWA TENGAH UTARA
              </small>
            </span>
          </Link>

          <Link href="/admin" style={styles.adminLink}>
            Admin
          </Link>
        </div>
      </header>

      <section style={styles.hero}>
        <p style={styles.heroLabel}>MEDIA INFORMASI DAN BERITA</p>
        <h1>Kabar Terkini Jawa Tengah Utara</h1>
        <p>
          Menyajikan informasi daerah, peristiwa, ekonomi,
          pendidikan, dan kabar masyarakat.
        </p>
      </section>

      <section style={styles.container}>
        <div style={styles.sectionTitle}>
          <div>
            <span style={styles.redLine}></span>
            <h2>Berita Terbaru</h2>
          </div>
          <span style={styles.count}>
            {articles.length} Berita
          </span>
        </div>

        {loading && <p>Memuat berita...</p>}

        {error && <p style={styles.error}>{error}</p>}

        {!loading && !error && articles.length === 0 && (
          <p>Belum ada berita yang diterbitkan.</p>
        )}

        <div style={styles.grid}>
          {articles.map((article) => (
            <Link
              href={`/berita/${article.slug}`}
              key={article.id}
              style={styles.card}
            >
              {article.image_url ? (
                <img
                  src={article.image_url}
                  alt={article.title}
                  style={styles.photo}
                />
              ) : (
                <div style={styles.noPhoto}>INFO JAWARA</div>
              )}

              <div style={styles.cardBody}>
                <span style={styles.category}>
                  {article.category}
                </span>

                <h3 style={styles.title}>
                  {article.title}
                </h3>

                <p style={styles.excerpt}>
                  {article.content?.slice(0, 135)}
                  {article.content?.length > 135 ? "..." : ""}
                </p>

                <div style={styles.meta}>
                  <span>{article.author}</span>
                  <span>{formatDate(article.published_at)}</span>
                </div>

                <span style={styles.readMore}>
                  Baca selengkapnya →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <footer style={styles.footer}>
        <img src={LOGO} alt="Info Jawara" style={styles.footerLogo} />
        <p>© {new Date().getFullYear()} INFO JAWARA</p>
        <p>Media Informasi Jawa Tengah Utara</p>
      </footer>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    minHeight: "100vh",
    background: "#f5f6f8",
    color: "#202124",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    background: "#ffffff",
    borderBottom: "3px solid #c82026",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  headerInner: {
    maxWidth: 1100,
    margin: "auto",
    padding: "12px 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    color: "#202124",
    textDecoration: "none",
  },
  logo: {
    width: 52,
    height: 52,
    objectFit: "contain",
  },
  tagline: {
    display: "block",
    fontSize: 10,
    color: "#777",
    marginTop: 4,
  },
  adminLink: {
    color: "#c82026",
    textDecoration: "none",
    fontWeight: "bold",
    fontSize: 13,
  },
  hero: {
    background: "#202b3b",
    color: "#fff",
    textAlign: "center",
    padding: "55px 20px",
  },
  heroLabel: {
    color: "#ffb6b6",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 2,
  },
  container: {
    maxWidth: 1100,
    margin: "35px auto",
    padding: "0 20px",
  },
  sectionTitle: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },
  redLine: {
    display: "inline-block",
    width: 5,
    height: 23,
    background: "#c82026",
    marginRight: 10,
    verticalAlign: "middle",
  },
  count: {
    color: "#777",
    fontSize: 13,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
    gap: 20,
  },
  card: {
    display: "block",
    background: "#fff",
    color: "#202124",
    textDecoration: "none",
    borderRadius: 9,
    overflow: "hidden",
    boxShadow: "0 2px 10px rgba(0,0,0,0.07)",
  },
  photo: {
    width: "100%",
    height: 190,
    objectFit: "cover",
    display: "block",
  },
  noPhoto: {
    height: 190,
    display: "grid",
    placeItems: "center",
    background: "#e5e7eb",
    color: "#777",
    fontWeight: "bold",
  },
  cardBody: {
    padding: 16,
  },
  category: {
    display: "inline-block",
    color: "#c82026",
    fontSize: 11,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  title: {
    fontSize: 18,
    lineHeight: 1.4,
    margin: "9px 0",
  },
  excerpt: {
    color: "#666",
    fontSize: 13,
    lineHeight: 1.6,
  },
  meta: {
    display: "flex",
    justifyContent: "space-between",
    gap: 8,
    color: "#888",
    fontSize: 11,
    marginTop: 15,
  },
  readMore: {
    display: "block",
    color: "#c82026",
    fontWeight: "bold",
    fontSize: 12,
    marginTop: 14,
  },
  error: {
    color: "#c82026",
  },
  footer: {
    background: "#202b3b",
    color: "#fff",
    textAlign: "center",
    padding: 30,
    fontSize: 12,
  },
  footerLogo: {
    width: 65,
    height: 65,
    objectFit: "contain",
  },
};
