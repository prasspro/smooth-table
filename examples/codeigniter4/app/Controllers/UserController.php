<?php
	namespace App\Controllers;
	use App\Models\UserModel;
	use CodeIgniter\HTTP\RequestInterface;
	use CodeIgniter\HTTP\ResponseInterface;
	
	class UserController extends BaseController
	{
		public function index()
		{
			helper(['form', 'html', 'inflector']);
			$params = $this->request->getJSON(true);
			if ($params) {
				$page = $params['page'] ?? 1;
				$perPage = $params['perPage'] ?? 10;
				$model = new UserModel();
				$users = $model->filter($params)->paginate($perPage, 'default', $page);
				$html = '';
				foreach ($users as $index => $item) {
					$no = ($page - 1) * $perPage + $index + 1;
					$items = ['route' => 'users', 'item' => $item, 'no' => $no];
					$html .= view('users/table', $items);
				}
				$response = [
                'data' => $users,
                'html' => $html,
                'pager' => [
				'current' => (int)$page,
				'lastPage' => $model->pager->getPageCount(),
				'total' => $model->pager->getTotal()
                ],
                'csrf_token' => csrf_hash()
				];
				return $this->response->setJSON($response);
			}
			
			$data = [
            'route' => 'users',
            'add' => 'users/form',
            'title' => 'Data Pengguna',
            'roles' => ['admin', 'manager', 'client'], // Static for demo
			];
			return view('users/list', $data);
		}
	}	