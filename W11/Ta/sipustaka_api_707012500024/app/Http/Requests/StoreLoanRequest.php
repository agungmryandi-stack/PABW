<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreLoanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'book_id'        => ['required', 'integer', 'exists:books,id'],
            'tanggal_pinjam' => ['required', 'date_format:Y-m-d'],
        ];
    }

    public function messages(): array
    {
        return [
            'book_id.exists'            => 'Buku tidak ditemukan.',
            'tanggal_pinjam.date_format' => 'Format tanggal harus YYYY-MM-DD.',
        ];
    }
}
