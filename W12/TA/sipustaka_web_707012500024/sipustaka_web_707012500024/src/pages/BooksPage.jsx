import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import {
  Alert,
  CoverPlaceholder,
  btnPrimary,
  coverSrc,
  inputClass,
} from "../components/ui";

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        // Endpoint publik, tidak perlu login
        const data = await apiRequest("/books");
        setBooks(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBooks();
  }, []);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return books;
    return books.filter((book) =>
      [book.judul, book.penulis, book.penerbit].some((field) =>
        String(field).toLowerCase().includes(keyword),
      ),
    );
  }, [books, search]);

  return (
    <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-700 p-6 lg:p-10">
      <div className="mx-auto max-w-screen-sm text-center mb-8">
        <h1 className="mb-3 text-3xl lg:text-4xl tracking-tight font-extrabold text-gray-900 dark:text-white">
          Koleksi Buku
        </h1>
        <p className="font-light text-gray-500 sm:text-lg dark:text-gray-400">
          Jelajahi buku perpustakaan. Login untuk meminjam atau mengelola buku.
        </p>
        {token && (
          <Link to="/books/new" className={`${btnPrimary} mt-5`}>
            + Tambah Buku
          </Link>
        )}
      </div>

      <div className="max-w-md mx-auto mb-8">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari judul, penulis, atau penerbit..."
          className={inputClass}
        />
      </div>

      {error && <Alert>{error}</Alert>}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-80 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 rounded-xl border border-dashed border-gray-300 dark:border-gray-600">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            {books.length === 0 ? "Belum ada buku" : "Buku tidak ditemukan"}
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {books.length === 0
              ? "Data buku akan tampil di sini setelah ditambahkan."
              : "Coba kata kunci pencarian lain."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((book) => {
            const src = coverSrc(book);
            return (
              <article
                key={book.id}
                className="flex flex-col bg-white border border-gray-200 rounded-lg shadow-xs hover:shadow-md transition-shadow overflow-hidden dark:bg-gray-800 dark:border-gray-700"
              >
                <Link to={`/books/${book.id}`}>
                  {src ? (
                    <img src={src} alt={`Sampul ${book.judul}`} className="w-full h-52 object-cover" />
                  ) : (
                    <CoverPlaceholder className="w-full h-52" />
                  )}
                </Link>
                <div className="flex flex-col flex-1 p-4">
                  <h2 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white line-clamp-2">
                    <Link to={`/books/${book.id}`} className="hover:text-primary-600">
                      {book.judul}
                    </Link>
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{book.penulis}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    {book.penerbit} · {book.tahun_terbit}
                  </p>
                  <div className="mt-auto pt-3 flex items-center justify-between">
                    <span
                      className={`text-xs font-medium px-2.5 py-0.5 rounded-sm ${
                        book.stok > 0
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                          : "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300"
                      }`}
                    >
                      {book.stok > 0 ? `Stok: ${book.stok}` : "Stok habis"}
                    </span>
                    <Link
                      to={`/books/${book.id}`}
                      className="text-sm font-medium text-primary-600 dark:text-primary-500 hover:underline"
                    >
                      Detail →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
