<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateLoanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'tanggal_pinjam'  => ['sometimes', 'required', 'date_format:Y-m-d'],
            'tanggal_kembali' => ['sometimes', 'nullable', 'date_format:Y-m-d', 'after_or_equal:tanggal_pinjam'],
            'status'          => ['sometimes', 'required', Rule::in(['Dipinjam', 'Dikembalikan'])],
        ];
    }

    public function messages(): array
    {
        return [
            'status.in' => 'Status harus Dipinjam atau Dikembalikan.',
            'tanggal_kembali.after_or_equal' => 'Tanggal kembali tidak boleh sebelum tanggal pinjam.',
        ];
    }
}
