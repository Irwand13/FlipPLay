<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    public function index(Request $request)
    {
        $media = Media::query()->published()
            ->when($request->query('title'), fn ($query, $title) => $query->where('title', 'like', "%{$title}%"))
            ->when($request->query('genre'), fn ($query, $genre) => $query->where('genre', $genre))
            ->when($request->query('type'), fn ($query, $type) => $query->where('type', $type))
            ->latest('id')
            ->paginate(min((int) $request->query('per_page', 10), 100));

        return MediaResource::collection($media);
    }

    public function show(Media $media)
    {
        abort_unless($media->status === 'published', 404);
        $media->load('users');

        return new MediaResource($media);
    }

    public function store(StoreMediaRequest $request)
    {
        $media = Media::create([...$request->validated(), 'status' => 'draft']);

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    public function update(UpdateMediaRequest $request, Media $media)
    {
        $media->update($request->validated());

        return new MediaResource($media);
    }

    public function destroy(Media $media)
    {
        $coverPath = $media->cover_path;

        $media->delete();

        if ($coverPath) {
            Storage::disk('public')->delete($coverPath);
        }

        return response()->noContent();
    }
}
