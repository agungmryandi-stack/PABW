<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLoanRequest;
use App\Http\Requests\UpdateLoanRequest;
use App\Models\Book;
use App\Models\Loan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LoanController extends Controller
{
    // GET /api/loans - semua peminjaman (wajib login)
    public function index(): JsonResponse
    {
        $loans = Loan::with(['book:id,judul', 'user:id,name'])->latest()->get();

        return response()->json($loans);
    }

    // GET /api/loans/{id} - satu peminjaman
    public function show(int|string $id): JsonResponse
    {
        return response()->json($this->findLoan($id)->load(['book:id,judul', 'user:id,name']));
    }

    // POST /api/loans - pinjam buku
    public function store(StoreLoanRequest $request): JsonResponse
    {
        $data = $request->validated();

        $loan = DB::transaction(function () use ($request, $data) {
            $book = Book::lockForUpdate()->find($data['book_id']);

            // Stok habis, tidak bisa dipinjam
            if ($book->stok < 1) {
                abort(422, 'Stok buku habis');
            }

            $book->decrement('stok');

            // user_id otomatis diisi dengan ID pengguna yang login
            return $request->user()->loans()->create([
                'book_id'        => $book->id,
                'tanggal_pinjam' => $data['tanggal_pinjam'],
                'status'         => 'Dipinjam',
            ]);
        });

        return response()->json($loan->load(['book:id,judul', 'user:id,name']), 201);
    }

    // PATCH /api/loans/{id} - ubah peminjaman (hanya pemilik)
    public function update(UpdateLoanRequest $request, int|string $id): JsonResponse
    {
        $loan = $this->findOwnedLoan($request, $id);
        $data = $request->validated();

        DB::transaction(function () use ($loan, &$data) {
            $statusBaru = $data['status'] ?? $loan->status;

            // Dipinjam -> Dikembalikan: stok bertambah, tanggal kembali otomatis hari ini
            if ($loan->status === 'Dipinjam' && $statusBaru === 'Dikembalikan') {
                $loan->book()->increment('stok');
                $data['tanggal_kembali'] ??= now()->toDateString();
            }

            // Dikembalikan -> Dipinjam: stok berkurang lagi
            if ($loan->status === 'Dikembalikan' && $statusBaru === 'Dipinjam') {
                if ($loan->book->stok < 1) {
                    abort(422, 'Stok buku habis');
                }
                $loan->book()->decrement('stok');
                $data['tanggal_kembali'] = null;
            }

            $loan->update($data);
        });

        return response()->json($loan->fresh()->load(['book:id,judul', 'user:id,name']));
    }

    // DELETE /api/loans/{id} - hapus peminjaman (hanya pemilik)
    public function destroy(Request $request, int|string $id): JsonResponse
    {
        $loan = $this->findOwnedLoan($request, $id);

        DB::transaction(function () use ($loan) {
            // Jika buku masih dipinjam, stok dikembalikan
            if ($loan->status === 'Dipinjam') {
                $loan->book()->increment('stok');
            }
            $loan->delete();
        });

        return response()->json(['message' => 'Peminjaman berhasil dihapus']);
    }

    // Mencari peminjaman, jika tidak ada kirim 404
    private function findLoan(int|string $id): Loan
    {
        $loan = Loan::find($id);

        if (! $loan) {
            abort(404, 'Peminjaman tidak ditemukan');
        }

        return $loan;
    }

    // Hanya pemilik peminjaman yang boleh lanjut
    private function findOwnedLoan(Request $request, int|string $id): Loan
    {
        $loan = $this->findLoan($id);

        if ($loan->user_id != $request->user()->id) {
            abort(403, 'Anda tidak memiliki izin untuk mengubah peminjaman ini');
        }

        return $loan;
    }
}
