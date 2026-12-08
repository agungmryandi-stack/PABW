import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import {
  Alert,
  Spinner,
  btnPrimary,
  coverSrc,
  inputClass,
  labelClass,
} from "../components/ui";

// Sama dengan aturan mimes:jpg,jpeg,png dan max:2048 pada StoreBookRequest Laravel
const ACCEPTED_TYPES = ["image/jpeg", "image/png"];
const ACCEPTED_EXT = /\.(jpe?g|png)$/i;
const MAX_FILE_SIZE = 2 * 1024 * 1024;

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const currentYear = new Date().getFullYear();

  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    penerbit: "",
    tahun_terbit: "",
    stok: "",
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [currentCover, setCurrentCover] = useState(null);
  const [currentCoverName, setCurrentCoverName] = useState("");
  const [removeCover, setRemoveCover] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setForm({
          judul: data.judul,
          penulis: data.penulis,
          penerbit: data.penerbit,
          tahun_terbit: data.tahun_terbit,
          stok: data.stok,
        });
        setCurrentCover(coverSrc(data));
        setCurrentCoverName(data.cover_name || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id, isEdit]);

  // Pratinjau sampul yang baru dipilih
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleFileChange(event) {
    const selected = event.target.files[0] || null;

    if (selected) {
      const typeOk = ACCEPTED_TYPES.includes(selected.type) || ACCEPTED_EXT.test(selected.name);
      if (!typeOk) {
        setError("Sampul harus berformat jpg, jpeg, atau png.");
        event.target.value = "";
        setFile(null);
        return;
      }
      if (selected.size > MAX_FILE_SIZE) {
        setError("Ukuran sampul maksimal 2 MB.");
        event.target.value = "";
        setFile(null);
        return;
      }
      setRemoveCover(false);
    }

    setError("");
    setFile(selected);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    // multipart/form-data agar sampul dapat ikut diunggah
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (file) formData.append("cover", file);

    if (isEdit) {
      // Method spoofing: PHP hanya membaca file pada request POST
      formData.append("_method", "PATCH");
      if (!file && removeCover) formData.append("remove_cover", "1");
    }

    try {
      const data = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      navigate(`/books/${data.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner text="Memuat form..." />;

  const shownCover = preview || (!removeCover ? currentCover : null);

  return (
    <section className="max-w-2xl mx-auto my-6 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-xs dark:bg-gray-800 dark:border-gray-700">
      <div className="mb-6">
        <Link
          to={isEdit ? `/books/${id}` : "/"}
          className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600"
        >
          ← Batal & Kembali
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          {isEdit ? "Edit Buku" : "Tambah Buku Baru"}
        </h1>
      </div>

      {error && <Alert>{error}</Alert>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="judul" className={labelClass}>Judul</label>
          <input id="judul" name="judul" value={form.judul} onChange={handleChange}
            maxLength={200} className={inputClass} required />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="penulis" className={labelClass}>Penulis</label>
            <input id="penulis" name="penulis" value={form.penulis} onChange={handleChange}
              maxLength={150} className={inputClass} required />
          </div>
          <div>
            <label htmlFor="penerbit" className={labelClass}>Penerbit</label>
            <input id="penerbit" name="penerbit" value={form.penerbit} onChange={handleChange}
              maxLength={150} className={inputClass} required />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="tahun_terbit" className={labelClass}>Tahun Terbit</label>
            <input id="tahun_terbit" name="tahun_terbit" type="number" min={1900} max={currentYear}
              value={form.tahun_terbit} onChange={handleChange} className={inputClass} required />
          </div>
          <div>
            <label htmlFor="stok" className={labelClass}>Stok</label>
            <input id="stok" name="stok" type="number" min={0}
              value={form.stok} onChange={handleChange} className={inputClass} required />
          </div>
        </div>

        <div>
          <label htmlFor="cover" className={labelClass}>
            Sampul (opsional, jpg/jpeg/png, maks. 2 MB)
          </label>
          <input id="cover" name="cover" type="file" accept=".jpg,.jpeg,.png"
            onChange={handleFileChange} className={inputClass} />

          {shownCover && (
            <div className="mt-3">
              <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                {preview ? "Pratinjau sampul baru:" : "Sampul saat ini:"}
              </p>
              <img src={shownCover} alt="Pratinjau sampul"
                className="max-h-56 rounded-lg border border-gray-200 dark:border-gray-600" />
            </div>
          )}

          {isEdit && currentCover && !file && (
            <label className="mt-3 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input type="checkbox" checked={removeCover}
                onChange={(e) => setRemoveCover(e.target.checked)} />
              Hapus sampul saat ini {currentCoverName && `(${currentCoverName})`}
            </label>
          )}
        </div>

        <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
          {submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan Buku"}
        </button>
      </form>
    </section>
  );
}
