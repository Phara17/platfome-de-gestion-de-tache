<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Task;
use App\Models\Notification;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index(Request $request, Project $project)
    {
        $this->authorizeProjectAccess($request->user(), $project);

        $query = $project->tasks()->with('assignee', 'creator')->orderBy('sort_order')->orderBy('id');

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        return response()->json($query->get());
    }

    public function store(Request $request, Project $project)
    {
        $this->authorizeProjectOwner($request->user(), $project);

        $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'nullable|string',
            'due_date'    => 'nullable|date',
            'priority'    => 'sometimes|in:low,medium,high',
            'status'      => 'sometimes|in:todo,in_progress,done',
            'assigned_to' => 'nullable|exists:users,id',
        ]);

        $status = $request->status ?? 'todo';
        $sortOrder = $project->tasks()->where('status', $status)->count();

        $task = Task::create([
            'title'       => $request->title,
            'description' => $request->description,
            'due_date'    => $request->due_date,
            'priority'    => $request->priority ?? 'medium',
            'status'      => $status,
            'project_id'  => $project->id,
            'assigned_to' => $request->assigned_to,
            'created_by'  => $request->user()->id,
            'sort_order'  => $sortOrder,
        ]);

        if ($request->assigned_to && $request->assigned_to !== $request->user()->id) {
            Notification::create([
                'user_id' => $request->assigned_to,
                'type'    => 'task_assigned',
                'message' => $request->user()->name . ' vous a assigné la tâche : ' . $task->title,
                'data'    => ['task_id' => $task->id, 'project_id' => $project->id],
            ]);
        }

        return response()->json($task->load('assignee', 'creator'), 201);
    }

    public function show(Request $request, Project $project, Task $task)
    {
        $this->authorizeProjectAccess($request->user(), $project);

        return response()->json($task->load('assignee', 'creator'));
    }

    public function update(Request $request, Project $project, Task $task)
    {
        $user    = $request->user();
        $isOwner = $project->owner_id === $user->id;

        // Un membre ne peut que changer le statut de SES tâches
        if (! $isOwner) {
            if ($task->assigned_to !== $user->id) {
                abort(403, 'Vous ne pouvez modifier que les tâches qui vous sont assignées.');
            }

            // Une tâche terminée ne peut plus être modifiée
            if ($task->status === 'done') {
                abort(403, 'Cette tâche est terminée et ne peut plus être modifiée.');
            }

            // Un membre ne peut changer que le statut
            $request->validate([
                'status' => 'required|in:todo,in_progress,done',
            ]);

            $task->update(['status' => $request->status]);

            return response()->json($task->load('assignee', 'creator'));
        }

        // Propriétaire : peut tout modifier (sauf rouvrir une tâche terminée)
        if ($task->status === 'done' && $request->has('status') && $request->status !== 'done') {
            abort(403, 'Une tâche terminée ne peut pas être rouverte.');
        }

        $request->validate([
            'title'       => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'due_date'    => 'nullable|date',
            'status'      => 'sometimes|in:todo,in_progress,done',
            'priority'    => 'sometimes|in:low,medium,high',
            'assigned_to' => 'nullable|exists:users,id',
        ]);

        $oldAssignee = $task->assigned_to;
        $task->update($request->only('title', 'description', 'due_date', 'status', 'priority', 'assigned_to'));

        if ($request->has('assigned_to') && $request->assigned_to !== $oldAssignee && $request->assigned_to) {
            Notification::create([
                'user_id' => $request->assigned_to,
                'type'    => 'task_assigned',
                'message' => $user->name . ' vous a assigné la tâche : ' . $task->title,
                'data'    => ['task_id' => $task->id, 'project_id' => $project->id],
            ]);
        }

        return response()->json($task->load('assignee', 'creator'));
    }

    public function destroy(Request $request, Project $project, Task $task)
    {
        $this->authorizeProjectOwner($request->user(), $project);

        $task->delete();

        return response()->json(['message' => 'Tâche supprimée avec succès.']);
    }

    public function reorder(Request $request, Project $project)
    {
        $this->authorizeProjectOwner($request->user(), $project);

        $request->validate([
            'tasks'              => 'required|array',
            'tasks.*.id'         => 'required|integer|exists:tasks,id',
            'tasks.*.status'     => 'required|in:todo,in_progress,done',
            'tasks.*.sort_order' => 'required|integer',
        ]);

        foreach ($request->tasks as $item) {
            Task::where('id', $item['id'])
                ->where('project_id', $project->id)
                ->update([
                    'status'     => $item['status'],
                    'sort_order' => $item['sort_order'],
                ]);
        }

        return response()->json(['message' => 'Ordre mis à jour.']);
    }

    public function complete(Request $request, Project $project, Task $task)
    {
        $this->authorizeProjectOwner($request->user(), $project);

        $task->update(['status' => 'done']);

        return response()->json($task->load('assignee', 'creator'));
    }

    private function authorizeProjectAccess($user, Project $project)
    {
        $isMember = $project->members()->where('user_id', $user->id)->exists();
        $isOwner  = $project->owner_id === $user->id;

        if (! $isOwner && ! $isMember) {
            abort(403, 'Accès refusé.');
        }
    }

    private function authorizeProjectOwner($user, Project $project)
    {
        if ($project->owner_id !== $user->id) {
            abort(403, 'Seul le propriétaire peut effectuer cette action.');
        }
    }
}
