import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import {
  Alert,
  CoverPlaceholder,
  Spinner,
  btnDanger,
  btnOutline,
  btnPrimary,
  coverSrc,
  inputClass,
  labelClass,
} from "../components/ui";

// Tanggal hari ini (YYYY-MM-DD) sesuai zona waktu lokal
function today() {
  return new Date().toLocaleDateString("en-CA");
}

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [borrowing, setBorrowing] = useState(false);
  const [tanggalPinjam, setTanggalPinjam] = useState(today);

  useEffect(() => {
    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setBook(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id]);

  async function handleDelete() {
    if (!window.confirm("Hapus buku ini beserta sampulnya? Tindakan ini tidak dapat dibatalkan.")) return;
    setActionError("");
    setDeleting(true);
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setActionError(err.message);
      setDeleting(false);
    }
  }

  async function handleBorrow(event) {
    event.preventDefault();
    setActionError("");
    setBorrowing(true);
    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({ book_id: Number(id), tanggal_pinjam: tanggalPinjam }),
      });
      navigate("/loans", { state: { message: `Buku "${book.judul}" berhasil dipinjam.` } });
    } catch (err) {
      // Contoh: 422 "Stok buku habis" dari Laravel
      setActionError(err.message);
      setBorrowing(false);
    }
  }

  if (loading) return <Spinner text="Memuat buku..." />;

  if (!book) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-center">
        <Alert>{error || "Buku tidak ditemukan"}</Alert>
        <Link to="/" className="text-primary-600 dark:text-primary-400 hover:underline font-medium">
          ← Kembali ke daftar buku
        </Link>
      </div>
    );
  }

  const src = coverSrc(book);
  const info = [
    ["Penulis", book.penulis],
    ["Penerbit", book.penerbit],
    ["Tahun Terbit", book.tahun_terbit],
    ["Stok Tersedia", book.stok],
  ];

  return (
    <article className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-xs p-6 lg:p-10">
      <Link to="/" className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 mb-6">
        ← Kembali ke Semua Buku
      </Link>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-1">
          {src ? (
            <img src={src} alt={`Sampul ${book.judul}`} className="w-full rounded-lg border border-gray-200 dark:border-gray-700" />
          ) : (
            <CoverPlaceholder className="w-full h-72 rounded-lg" />
          )}
        </div>

        <div className="md:col-span-2">
          <h1 className="mb-4 text-3xl font-extrabold leading-tight text-gray-900 dark:text-white">
            {book.judul}
          </h1>

          <dl className="grid grid-cols-3 gap-y-2 text-sm mb-6">
            {info.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-gray-500 dark:text-gray-400">{label}</dt>
                <dd className="col-span-2 font-medium text-gray-900 dark:text-white">{value}</dd>
              </div>
            ))}
          </dl>

          {actionError && <Alert>{actionError}</Alert>}

          {token ? (
            <>
              <form onSubmit={handleBorrow} className="flex flex-wrap items-end gap-3 p-4 mb-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600">
                <div>
                  <label htmlFor="tanggal_pinjam" className={labelClass}>Tanggal Pinjam</label>
                  <input
                    id="tanggal_pinjam" type="date" value={tanggalPinjam}
                    onChange={(e) => setTanggalPinjam(e.target.value)}
                    className={inputClass} required
                  />
                </div>
                <button type="submit" disabled={borrowing || book.stok < 1} className={btnPrimary}>
                  {borrowing ? "Memproses..." : book.stok < 1 ? "Stok Habis" : "Pinjam Buku"}
                </button>
              </form>

              <div className="flex items-center gap-3">
                <Link to={`/books/${id}/edit`} className={btnOutline}>Edit Buku</Link>
                <button onClick={handleDelete} disabled={deleting} className={btnDanger}>
                  {deleting ? "Menghapus..." : "Hapus Buku"}
                </button>
              </div>
            </>
          ) : (
            <p className="p-4 text-sm rounded-lg bg-primary-50 text-primary-800 dark:bg-gray-700 dark:text-primary-300">
              <Link to="/login" state={{ from: `/books/${id}` }} className="font-semibold underline">
                Login
              </Link>{" "}
              untuk meminjam, mengubah, atau menghapus buku.
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
