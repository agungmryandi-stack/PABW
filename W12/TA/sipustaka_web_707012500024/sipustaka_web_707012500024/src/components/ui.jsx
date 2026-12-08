// Komponen & class kecil yang dipakai di banyak halaman

export const inputClass =
  "bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white";

export const labelClass =
  "block mb-2 text-sm font-medium text-gray-900 dark:text-white";

export const btnPrimary =
  "inline-flex items-center justify-center text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors disabled:opacity-50 cursor-pointer";

export const btnOutline =
  "inline-flex items-center justify-center text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 focus:ring-4 focus:ring-gray-100 font-medium rounded-lg text-sm px-4 py-2 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 cursor-pointer";

export const btnDanger =
  "inline-flex items-center justify-center text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-4 py-2 transition-colors disabled:opacity-50 cursor-pointer";

export function Alert({ type = "error", children }) {
  const styles = {
    error:
      "text-red-800 bg-red-50 border-red-200 dark:bg-gray-900 dark:text-red-400",
    success:
      "text-emerald-800 bg-emerald-50 border-emerald-200 dark:bg-gray-900 dark:text-emerald-400",
  };
  return (
    <div
      role="alert"
      className={`p-4 mb-4 text-sm rounded-lg border ${styles[type]}`}
    >
      {type === "error" && <span className="font-medium">Error: </span>}
      {children}
    </div>
  );
}

export function Spinner({ text = "Memuat..." }) {
  return (
    <div className="py-16 text-center">
      <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-gray-500 dark:text-gray-400">{text}</p>
    </div>
  );
}

export function formatDate(dateString) {
  if (!dateString) return "-";
  // "YYYY-MM-DD" dibaca sebagai tanggal lokal agar tidak bergeser zona waktu
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateString)
    ? new Date(`${dateString}T00:00:00`)
    : new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// URL sampul dari GET /api/books/{id}/cover (cache-bust agar sampul baru langsung tampil)
export function coverSrc(book) {
  if (!book?.cover_url) return null;
  return `${book.cover_url}?v=${encodeURIComponent(book.updated_at || "")}`;
}

export function CoverPlaceholder({ className = "" }) {
  return (
    <div
      className={`flex items-center justify-center bg-primary-100 text-primary-600 dark:bg-gray-700 dark:text-primary-400 ${className}`}
    >
      <svg
        className="w-12 h-12"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
        />
      </svg>
    </div>
  );
}
