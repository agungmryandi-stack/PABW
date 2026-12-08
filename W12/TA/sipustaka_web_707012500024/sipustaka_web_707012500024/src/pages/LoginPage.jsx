import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { Alert, btnPrimary, inputClass, labelClass } from "../components/ui";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      login(data.access_token, data.user);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="max-w-md mx-auto my-10 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-xs dark:bg-gray-800 dark:border-gray-700">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Login ke Akun Anda
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Masuk untuk mengelola buku dan peminjaman.
        </p>
      </div>

      {location.state?.message && <Alert type="success">{location.state.message}</Alert>}
      {error && <Alert>{error}</Alert>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className={labelClass}>Alamat Email</label>
          <input
            type="email" id="email" name="email" value={form.email}
            onChange={handleChange} placeholder="nama@email.com"
            className={inputClass} required
          />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>Kata Sandi</label>
          <input
            type="password" id="password" name="password" value={form.password}
            onChange={handleChange} placeholder="••••••••"
            className={inputClass} required
          />
        </div>
        <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
          {submitting ? "Memeriksa kredensial..." : "Masuk sekarang"}
        </button>
      </form>

      <p className="mt-6 text-sm text-center text-gray-500 dark:text-gray-400">
        Belum memiliki akun?{" "}
        <Link to="/register" className="font-medium text-primary-600 hover:underline dark:text-primary-500">
          Daftar di sini
        </Link>
      </p>
    </section>
  );
}
