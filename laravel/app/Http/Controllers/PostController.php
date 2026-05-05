<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;

class PostController extends Controller
{
    /**
     * Display a paginated listing of all posts.
     *
     * GET /api/posts
     * Query params: ?page=1&per_page=5
     */
    public function index(Request $request)
    {
        $perPage = $request->query('per_page', 5);

        // Eager-load user, order newest first
        $posts = Post::with('user:id,name,email')
            ->latest()
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'data'    => $posts->items(),
            'meta'    => [
                'current_page' => $posts->currentPage(),
                'last_page'    => $posts->lastPage(),
                'per_page'     => $posts->perPage(),
                'total'        => $posts->total(),
                'from'         => $posts->firstItem(),
                'to'           => $posts->lastItem(),
            ],
        ], 200);
    }

    /**
     * Store a newly created post.
     *
     * POST /api/posts
     */
    public function store(Request $request)
    {
        // Validate request
        $validated = $request->validate([
            'title'   => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
        ]);

        // Create post, associate with authenticated user
        $post = Post::create([
            'user_id' => $request->user()->id,
            'title'   => $validated['title'],
            'content' => $validated['content'],
        ]);

        // Load the user relationship for response
        $post->load('user:id,name,email');

        return response()->json([
            'success' => true,
            'message' => 'Post created successfully.',
            'data'    => $post,
        ], 201);
    }

    /**
     * Display the specified post.
     *
     * GET /api/posts/{id}
     */
    public function show(string $id)
    {
        $post = Post::with('user:id,name,email')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data'    => $post,
        ], 200);
    }

    /**
     * Update the specified post (owner only).
     *
     * PUT /api/posts/{id}
     */
    public function update(Request $request, string $id)
    {
        $post = Post::findOrFail($id);

        // Authorization: only the post owner can edit
        if ($post->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'You are not authorized to edit this post.',
            ], 403);
        }

        // Validate request
        $validated = $request->validate([
            'title'   => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
        ]);

        $post->update($validated);
        $post->load('user:id,name,email');

        return response()->json([
            'success' => true,
            'message' => 'Post updated successfully.',
            'data'    => $post,
        ], 200);
    }

    /**
     * Remove the specified post (owner only).
     *
     * DELETE /api/posts/{id}
     */
    public function destroy(Request $request, string $id)
    {
        $post = Post::findOrFail($id);

        // Authorization: only the post owner can delete
        if ($post->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'You are not authorized to delete this post.',
            ], 403);
        }

        $post->delete();

        return response()->json([
            'success' => true,
            'message' => 'Post deleted successfully.',
        ], 200);
    }
}
