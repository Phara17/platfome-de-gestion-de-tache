<?php

namespace App\Traits;

use App\Models\Project;

trait AuthorizesProjectAccess
{
    protected function authorizeProjectAccess($user, Project $project): void
    {
        $isMember = $project->members()->where('user_id', $user->id)->exists();
        $isOwner  = $project->owner_id === $user->id;

        if (! $isOwner && ! $isMember) {
            abort(403, 'Accès refusé.');
        }
    }

    protected function authorizeProjectOwner($user, Project $project): void
    {
        if ($project->owner_id !== $user->id) {
            abort(403, 'Seul le propriétaire peut effectuer cette action.');
        }
    }
}
