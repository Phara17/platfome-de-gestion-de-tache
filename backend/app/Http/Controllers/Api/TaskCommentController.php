<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Task;
use App\Models\TaskComment;
use Illuminate\Http\Request;

class TaskCommentController extends Controller
{
    private function authorizeAccess($user, Project $project)
    {
        $isMember = $project->members()->where('user_id', $user->id)->exists();
        $isOwner  = $project->owner_id === $user->id;
        if (! $isOwner && ! $isMember) {
            abort(403, 'Accès refusé.');
        }
    }

    public function index(Request $request, Project $project, Task $task)
    {
        $this->authorizeAccess($request->user(), $project);
        return response()->json($task->comments()->with('author')->latest()->get());
    }

    public function store(Request $request, Project $project, Task $task)
    {
        $this->authorizeAccess($request->user(), $project);

        $request->validate([
            'content' => 'required|string|max:2000',
        ]);

        $comment = $task->comments()->create([
            'user_id' => $request->user()->id,
            'content' => $request->content,
        ]);

        return response()->json($comment->load('author'), 201);
    }

    public function destroy(Request $request, Project $project, Task $task, TaskComment $comment)
    {
        $this->authorizeAccess($request->user(), $project);

        // Seul l'auteur du commentaire ou le propriétaire du projet peut supprimer
        if ($comment->user_id !== $request->user()->id && $project->owner_id !== $request->user()->id) {
            abort(403, 'Vous ne pouvez pas supprimer ce commentaire.');
        }

        $comment->delete();

        return response()->json(['message' => 'Commentaire supprimé.']);
    }
}
