import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { Alert, Spinner, btnDanger, btnOutline, formatDate } from "../components/ui";

export default function LoansPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.message || "");
  const [busyId, setBusyId] = useState(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    async function loadLoans() {
      try {
        const data = await apiRequest("/loans");
        setLoans(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadLoans();
  }, []);

  // GET /loans mengembalikan peminjaman semua pengguna,
  // sehingga daftar "milik saya" difilter dengan user_id
  const visibleLoans = showAll
    ? loans
    : loans.filter((loan) => Number(loan.user_id) === Number(user?.id));

  async function handleReturn(loan) {
    setError("");
    setSuccess("");
    setBusyId(loan.id);
    try {
      const updated = await apiRequest(`/loans/${loan.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      setLoans((current) => current.map((l) => (l.id === loan.id ? updated : l)));
      setSuccess("Status peminjaman diubah menjadi Dikembalikan.");
    } catch (err) {
      setError(err.message); // contoh: 403 dari Laravel
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(loan) {
    if (!window.confirm("Hapus data peminjaman ini?")) return;
    setError("");
    setSuccess("");
    setBusyId(loan.id);
    try {
      await apiRequest(`/loans/${loan.id}`, { method: "DELETE" });
      setLoans((current) => current.filter((l) => l.id !== loan.id));
      setSuccess("Peminjaman berhasil dihapus.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <Spinner text="Memuat peminjaman..." />;

  return (
    <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-xs p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            {showAll ? "Semua Peminjaman" : "Peminjaman Saya"}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Kelola buku yang sedang atau pernah Anda pinjam.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
          Tampilkan semua pengguna (uji 403)
        </label>
      </div>

      {success && <Alert type="success">{success}</Alert>}
      {error && <Alert>{error}</Alert>}

      {visibleLoans.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed border-gray-300 dark:border-gray-600">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">Belum ada peminjaman</h3>
          <Link to="/" className="mt-3 inline-block text-sm font-medium text-primary-600 hover:underline">
            Cari buku untuk dipinjam →
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-700 dark:text-gray-300">
            <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3">Buku</th>
                {showAll && <th className="px-4 py-3">Peminjam</th>}
                <th className="px-4 py-3">Tgl Pinjam</th>
                <th className="px-4 py-3">Tgl Kembali</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {visibleLoans.map((loan) => (
                <tr key={loan.id} className="border-b border-gray-100 dark:border-gray-700">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                    <Link to={`/books/${loan.book_id}`} className="hover:text-primary-600">
                      {loan.book?.judul || `Buku #${loan.book_id}`}
                    </Link>
                  </td>
                  {showAll && <td className="px-4 py-3">{loan.user?.name || `#${loan.user_id}`}</td>}
                  <td className="px-4 py-3">{formatDate(loan.tanggal_pinjam)}</td>
                  <td className="px-4 py-3">{formatDate(loan.tanggal_kembali)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-medium px-2.5 py-0.5 rounded-sm ${
                        loan.status === "Dipinjam"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                      }`}
                    >
                      {loan.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {loan.status === "Dipinjam" && (
                        <button onClick={() => handleReturn(loan)} disabled={busyId === loan.id} className={btnOutline}>
                          Dikembalikan
                        </button>
                      )}
                      <button onClick={() => handleDelete(loan)} disabled={busyId === loan.id} className={btnDanger}>
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
