<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

// Validasi tambah konten di Creator Studio (store).
// Aturan cover mengikuti modul: gambar jpg/jpeg/png/webp, maks 10 MB.
class StoreStudioMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255|unique:media,title',
            'type' => 'required|in:anime,drama,manga,light_novel',
            'genre' => 'required|string|max:100',
            'year' => 'required|integer|min:1900|max:2100',
            'creator' => 'nullable|string|max:255',
            'episodes' => 'nullable|integer|min:1',
            'is_available' => 'boolean',
            'cover' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:10240',
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi.',
            'title.unique' => 'Judul media sudah ada.',
            'type.in' => 'Tipe media harus anime, drama, manga, atau light_novel.',
            'genre.required' => 'Genre wajib diisi.',
            'year.required' => 'Tahun wajib diisi.',
            'cover.image' => 'File cover harus berupa gambar.',
            'cover.mimes' => 'Format cover harus JPG, JPEG, PNG, atau WEBP.',
            'cover.max' => 'Ukuran cover maksimal 10 MB.',
        ];
    }
}
