<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'type' => $this->type,
            'genre' => $this->genre,
            'year' => $this->year,
            'creator' => $this->creator,
            'episodes' => $this->episodes,
            'is_available' => $this->is_available,
            'status' => $this->status,
            'cover_path' => $this->cover_path,
            'cover_url' => $this->cover_path
                ? asset('storage/' . $this->cover_path)
                : null,
            'users' => UserResource::collection($this->whenLoaded('users')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
