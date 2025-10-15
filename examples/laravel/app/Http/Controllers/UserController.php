<?php
	namespace App\Http\Controllers;
	use App\Models\User;
	use Illuminate\Http\Request;
	
	class UserController extends Controller
	{
		public function index(Request $request)
		{
			$params = $request->all();
			if ($request->expectsJson()) {
				$page = $params['page'] ?? 1;
				$perPage = $params['perPage'] ?? 10;
				$query = User::query();
				if (!empty($params['search'])) {
					$query->where(function($q) use ($params) {
						$q->where('username', 'like', '%'.$params['search'].'%')
						->orWhere('email', 'like', '%'.$params['search'].'%')
						->orWhere('full_name', 'like', '%'.$params['search'].'%');
					});
				}
				if (!empty($params['filters']['role_id'])) {
					$query->where('role_name', $params['filters']['role_id']);
				}
				if (!empty($params['filters']['status'])) {
					$query->where('status', $params['filters']['status']);
				}
				if (!empty($params['filters']['start_date']) && !empty($params['filters']['end_date'])) {
					$query->whereBetween('created_at', [$params['filters']['start_date'], $params['filters']['end_date']]);
				}
				$users = $query->paginate($perPage, ['*'], 'page', $page);
				$html = '';
				foreach ($users as $index => $item) {
					$no = ($page - 1) * $perPage + $index + 1;
					$html .= view('users.table', compact('item', 'no'))->render();
				}
				return response()->json([
                'data' => $users->items(),
                'html' => $html,
                'pager' => [
				'current' => $page,
				'lastPage' => $users->lastPage(),
				'total' => $users->total()
                ]
				]);
			}
			
			$data = [
            'title' => 'Data Pengguna',
            'roles' => ['admin', 'manager', 'client']
			];
			return view('users.index', $data);
		}
	}	