<?php
	namespace App\Models;
	use CodeIgniter\Model;
	
	class UserModel extends Model
	{
		protected $table = 'users';
		protected $allowedFields = ['username', 'email', 'full_name', 'role_name', 'status', 'created_at', 'phone'];
		
		public function filter($params)
		{
			$builder = $this->builder();
			if (!empty($params['search'])) {
				$builder->like('username', $params['search'])
				->orLike('email', $params['search'])
				->orLike('full_name', $params['search']);
			}
			if (!empty($params['filters']['role_id'])) {
				$builder->where('role_name', $params['filters']['role_id']);
			}
			if (!empty($params['filters']['status'])) {
				$builder->where('status', $params['filters']['status']);
			}
			if (!empty($params['filters']['start_date']) && !empty($params['filters']['end_date'])) {
				$builder->where('created_at >=', $params['filters']['start_date'])
				->where('created_at <=', $params['filters']['end_date']);
			}
			return $builder;
		}
	}	