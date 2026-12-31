<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreStudioMediaRequest;
use App\Http\Requests\UpdateStudioMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Throwable;

// Creator Studio: CRUD konten FlipPlay, hanya untuk role creator.
// Upload cover mengikuti pola BookController pada modul (simpan file dulu,
// rollback file bila simpan database gagal; hapus file lama saat ganti cover).
class StudioController extends Controller
{
    public function index(Request $request)
    {
        $media = Media::query()->where('user_id', $request->user()->id)->latest('id')->paginate(min((int) $request->query('per_page', 10), 100));

        return MediaResource::collection($media);
    }

    public function show(Request $request, Media $media)
    {
        abort_unless($media->user_id === $request->user()->id, 403, 'Konten ini bukan milikmu.');
        $media->load('users');

        return new MediaResource($media);
    }

    public function store(StoreStudioMediaRequest $request)
    {
        $data = $request->safe()->except('cover');
        $data['user_id'] = $request->user()->id;
        $data['status'] = 'draft';
        $storedPath = null;

        if ($request->hasFile('cover')) {
            $storedPath = $request->file('cover')->store('covers', 'public');
            $data['cover_path'] = $storedPath;
        }

        try {
            $media = Media::create($data);
        } catch (Throwable $exception) {
            if ($storedPath) {
                Storage::disk('public')->delete($storedPath);
            }

            throw $exception;
        }

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    public function update(UpdateStudioMediaRequest $request, Media $media)
    {
        abort_unless($media->user_id === $request->user()->id, 403, 'Konten ini bukan milikmu.');
        $data = $request->safe()->except('cover');
        $oldPath = $media->cover_path;
        $newPath = null;

        if ($request->hasFile('cover')) {
            $newPath = $request->file('cover')->store('covers', 'public');
            $data['cover_path'] = $newPath;
        }

        try {
            $media->update($data);
        } catch (Throwable $exception) {
            if ($newPath) {
                Storage::disk('public')->delete($newPath);
            }

            throw $exception;
        }

        if ($newPath && $oldPath) {
            Storage::disk('public')->delete($oldPath);
        }

        return new MediaResource($media);
    }

    public function updateStatus(Request $request, Media $media)
    {
        abort_unless($media->user_id === $request->user()->id, 403, 'Konten ini bukan milikmu.');
        $validated = $request->validate([
            'status' => 'required|in:draft,published',
        ]);
        $media->update(['status' => $validated['status']]);

        return new MediaResource($media);
    }

    public function destroy(Request $request, Media $media)
    {
        abort_unless($media->user_id === $request->user()->id, 403, 'Konten ini bukan milikmu.');
        $coverPath = $media->cover_path;

        $media->delete();

        if ($coverPath) {
            Storage::disk('public')->delete($coverPath);
        }

        return response()->noContent();
    }
}
