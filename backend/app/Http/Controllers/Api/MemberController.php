<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\User;
use App\Models\Notification;
use Illuminate\Http\Request;

class MemberController extends Controller
{
    public function index(Request $request, Project $project)
    {
        $this->authorizeProjectAccess($request->user(), $project);

        $members = $project->members()->get();
        $owner   = $project->owner;

        return response()->json([
            'owner'   => $owner,
            'members' => $members,
        ]);
    }

    public function store(Request $request, Project $project)
    {
        $this->authorizeProjectOwner($request->user(), $project);

        $request->validate([
            'email' => 'required|email|exists:users,email',
            'role'  => 'sometimes|in:admin,member',
        ]);

        $user = User::where('email', $request->email)->first();

        if ($project->owner_id === $user->id) {
            return response()->json(['message' => 'Cet utilisateur est déjà propriétaire du projet.'], 422);
        }

        if ($project->members()->where('user_id', $user->id)->exists()) {
            return response()->json(['message' => 'Cet utilisateur est déjà membre du projet.'], 422);
        }

        $project->members()->attach($user->id, ['role' => $request->role ?? 'member']);

        Notification::create([
            'user_id' => $user->id,
            'type'    => 'project_invitation',
            'message' => $request->user()->name . ' vous a ajouté au projet : ' . $project->name,
            'data'    => ['project_id' => $project->id],
        ]);

        return response()->json(['message' => 'Membre ajouté avec succès.'], 201);
    }

    public function destroy(Request $request, Project $project, User $user)
    {
        $this->authorizeProjectOwner($request->user(), $project);

        $project->members()->detach($user->id);

        return response()->json(['message' => 'Membre retiré avec succès.']);
    }

    public function searchUsers(Request $request)
    {
        $request->validate(['query' => 'required|string|min:2']);

        $users = User::where('email', 'like', '%' . $request->query . '%')
            ->orWhere('name', 'like', '%' . $request->query . '%')
            ->select('id', 'name', 'email', 'avatar')
            ->limit(10)
            ->get();

        return response()->json($users);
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
            abort(403, 'Seul le propriétaire peut gérer les membres.');
        }
    }
}
