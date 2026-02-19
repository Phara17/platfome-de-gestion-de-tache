<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Task;
use App\Models\Subtask;
use Illuminate\Http\Request;

class SubtaskController extends Controller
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
        return response()->json($task->subtasks()->orderBy('sort_order')->orderBy('id')->get());
    }

    public function store(Request $request, Project $project, Task $task)
    {
        $this->authorizeAccess($request->user(), $project);

        $request->validate([
            'title' => 'required|string|max:255',
        ]);

        $subtask = $task->subtasks()->create([
            'title'      => $request->title,
            'completed'  => false,
            'sort_order' => $task->subtasks()->count(),
        ]);

        return response()->json($subtask, 201);
    }

    public function update(Request $request, Project $project, Task $task, Subtask $subtask)
    {
        $this->authorizeAccess($request->user(), $project);

        $request->validate([
            'title'     => 'sometimes|string|max:255',
            'completed' => 'sometimes|boolean',
        ]);

        $subtask->update($request->only('title', 'completed'));

        return response()->json($subtask);
    }

    public function destroy(Request $request, Project $project, Task $task, Subtask $subtask)
    {
        $this->authorizeAccess($request->user(), $project);

        $subtask->delete();

        return response()->json(['message' => 'Sous-tâche supprimée.']);
    }
}
