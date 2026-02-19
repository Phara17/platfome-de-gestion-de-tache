<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Notification;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $owned = $user->ownedProjects()->with(['owner', 'members'])->get()
            ->each(fn($p) => $p->setAttribute('user_role', 'admin'));

        $memberProjects = $user->projects()->with(['owner', 'members'])->get()
            ->each(fn($p) => $p->setAttribute('user_role', $p->pivot->role ?? 'member'));

        $projects = $owned->merge($memberProjects)->unique('id')->values();

        return response()->json($projects);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'        => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        $project = Project::create([
            'name'        => $request->name,
            'description' => $request->description,
            'owner_id'    => $request->user()->id,
        ]);

        return response()->json($project->load('owner', 'members'), 201);
    }

    public function show(Request $request, Project $project)
    {
        $this->authorizeProjectAccess($request->user(), $project);

        return response()->json($project->load('owner', 'members', 'tasks.assignee', 'tasks.creator'));
    }

    public function update(Request $request, Project $project)
    {
        $this->authorizeProjectOwner($request->user(), $project);

        $request->validate([
            'name'        => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'status'      => 'sometimes|in:active,archived',
        ]);

        $project->update($request->only('name', 'description', 'status'));

        return response()->json($project->load('owner', 'members'));
    }

    public function destroy(Request $request, Project $project)
    {
        $this->authorizeProjectOwner($request->user(), $project);

        $project->delete();

        return response()->json(['message' => 'Projet supprimé avec succès.']);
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
