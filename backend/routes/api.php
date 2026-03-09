<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\MemberController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\SubtaskController;
use App\Http\Controllers\Api\TaskCommentController;

// Auth routes (publiques) — limité à 10 tentatives par minute par IP
Route::prefix('auth')->middleware('throttle:10,1')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
});

// Routes protégées
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Profil utilisateur
    Route::get('/user/profile', [UserController::class, 'show']);
    Route::put('/user/profile', [UserController::class, 'update']);
    Route::put('/user/password', [UserController::class, 'updatePassword']);

    // Recherche d'utilisateurs pour invitations
    Route::get('/users/search', [MemberController::class, 'searchUsers']);

    // Projets
    Route::apiResource('projects', ProjectController::class);

    // Membres d'un projet
    Route::get('/projects/{project}/members', [MemberController::class, 'index']);
    Route::post('/projects/{project}/members', [MemberController::class, 'store']);
    Route::delete('/projects/{project}/members/{user}', [MemberController::class, 'destroy']);

    // Tâches d'un projet
    Route::get('/projects/{project}/tasks', [TaskController::class, 'index']);
    Route::post('/projects/{project}/tasks', [TaskController::class, 'store']);
    Route::post('/projects/{project}/tasks/reorder', [TaskController::class, 'reorder']);
    Route::get('/projects/{project}/tasks/{task}', [TaskController::class, 'show']);
    Route::put('/projects/{project}/tasks/{task}', [TaskController::class, 'update']);
    Route::delete('/projects/{project}/tasks/{task}', [TaskController::class, 'destroy']);
    Route::patch('/projects/{project}/tasks/{task}/complete', [TaskController::class, 'complete']);

    // Sous-tâches
    Route::get('/projects/{project}/tasks/{task}/subtasks',              [SubtaskController::class, 'index']);
    Route::post('/projects/{project}/tasks/{task}/subtasks',             [SubtaskController::class, 'store']);
    Route::patch('/projects/{project}/tasks/{task}/subtasks/{subtask}',  [SubtaskController::class, 'update']);
    Route::delete('/projects/{project}/tasks/{task}/subtasks/{subtask}', [SubtaskController::class, 'destroy']);

    // Commentaires
    Route::get('/projects/{project}/tasks/{task}/comments',             [TaskCommentController::class, 'index']);
    Route::post('/projects/{project}/tasks/{task}/comments',            [TaskCommentController::class, 'store']);
    Route::delete('/projects/{project}/tasks/{task}/comments/{comment}',[TaskCommentController::class, 'destroy']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::delete('/notifications/{notification}', [NotificationController::class, 'destroy']);
});
