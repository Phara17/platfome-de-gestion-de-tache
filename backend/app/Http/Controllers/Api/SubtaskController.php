<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Task;
use App\Models\Subtask;
use App\Traits\AuthorizesProjectAccess;
use Illuminate\Http\Request;

class SubtaskController extends Controller
{
    use AuthorizesProjectAccess;

    public function index(Request $request, Project $project, Task $task)
    {
        $this->authorizeProjectAccess($request->user(), $project);

        if ($task->project_id !== $project->id) {
            abort(404);
        }

        return response()->json($task->subtasks()->orderBy('sort_order')->orderBy('id')->get());
    }

    public function store(Request $request, Project $project, Task $task)
    {
        $this->authorizeProjectAccess($request->user(), $project);

        if ($task->project_id !== $project->id) {
            abort(404);
        }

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
        $this->authorizeProjectAccess($request->user(), $project);

        if ($task->project_id !== $project->id || $subtask->task_id !== $task->id) {
            abort(404);
        }

        $request->validate([
            'title'     => 'sometimes|string|max:255',
            'completed' => 'sometimes|boolean',
        ]);

        $subtask->update($request->only('title', 'completed'));

        return response()->json($subtask);
    }

    public function destroy(Request $request, Project $project, Task $task, Subtask $subtask)
    {
        $this->authorizeProjectAccess($request->user(), $project);

        if ($task->project_id !== $project->id || $subtask->task_id !== $task->id) {
            abort(404);
        }

        $subtask->delete();

        return response()->json(['message' => 'Sous-tâche supprimée.']);
    }
}
