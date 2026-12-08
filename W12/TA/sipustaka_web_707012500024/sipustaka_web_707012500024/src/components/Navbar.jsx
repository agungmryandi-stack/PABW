import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { btnPrimary } from "./ui";

const linkClass = ({ isActive }) =>
  `text-sm font-medium px-3 py-2 rounded-lg transition-colors ${
    isActive
      ? "text-primary-700 bg-primary-50 dark:bg-gray-700 dark:text-primary-400"
      : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
  }`;

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-50">
      <nav className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 dark:bg-gray-800 dark:border-gray-700 shadow-xs">
        <div className="flex flex-wrap justify-between items-center gap-3 mx-auto max-w-screen-xl">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center space-x-2">
              <svg
                className="w-8 h-8 text-primary-600 dark:text-primary-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
              <span className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                Si<span className="text-primary-600 dark:text-primary-500">Pustaka</span>
              </span>
            </Link>
            <div className="flex items-center gap-1">
              <NavLink to="/" end className={linkClass}>
                Buku
              </NavLink>
              {token && (
                <NavLink to="/loans" className={linkClass}>
                  Peminjaman
                </NavLink>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {token ? (
              <>
                {user?.name && (
                  <span className="hidden md:inline-block text-sm text-gray-700 dark:text-gray-300">
                    Halo,{" "}
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {user.name}
                    </span>
                  </span>
                )}
                <Link to="/books/new" className={btnPrimary}>
                  + Tambah Buku
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-700 hover:text-red-600 hover:bg-red-50 font-medium rounded-lg text-sm px-3 py-2 dark:text-gray-300 dark:hover:text-red-400 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-800 dark:text-white hover:bg-gray-100 font-medium rounded-lg text-sm px-4 py-2 dark:hover:bg-gray-700 transition-colors"
                >
                  Log in
                </Link>
                <Link to="/register" className={btnPrimary}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
