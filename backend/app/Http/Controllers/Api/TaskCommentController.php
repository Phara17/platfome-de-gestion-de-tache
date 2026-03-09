<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Task;
use App\Models\TaskComment;
use App\Traits\AuthorizesProjectAccess;
use Illuminate\Http\Request;

class TaskCommentController extends Controller
{
    use AuthorizesProjectAccess;

    public function index(Request $request, Project $project, Task $task)
    {
        $this->authorizeProjectAccess($request->user(), $project);

        if ($task->project_id !== $project->id) {
            abort(404);
        }

        return response()->json($task->comments()->with('author')->latest()->get());
    }

    public function store(Request $request, Project $project, Task $task)
    {
        $this->authorizeProjectAccess($request->user(), $project);

        if ($task->project_id !== $project->id) {
            abort(404);
        }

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
        $this->authorizeProjectAccess($request->user(), $project);

        if ($task->project_id !== $project->id || $comment->task_id !== $task->id) {
            abort(404);
        }

        // Seul l'auteur du commentaire ou le propriétaire du projet peut supprimer
        if ($comment->user_id !== $request->user()->id && $project->owner_id !== $request->user()->id) {
            abort(403, 'Vous ne pouvez pas supprimer ce commentaire.');
        }

        $comment->delete();

        return response()->json(['message' => 'Commentaire supprimé.']);
    }
}
