<?php
	namespace App\Models;
	use Illuminate\Database\Eloquent\Model;
	
	class User extends Model
	{
		protected $fillable = ['username', 'email', 'full_name', 'role_name', 'status', 'created_at', 'phone'];
		protected $casts = ['created_at' => 'datetime'];
	}	