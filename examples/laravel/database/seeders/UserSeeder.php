<?php
    namespace Database\Seeders;
    use Illuminate\Database\Seeder;
    use App\Models\User;
    
    class UserSeeder extends Seeder
    {
        public function run()
        {
            $users = json_decode(file_get_contents(public_path('users.json')), true);
            foreach ($users as $user) {
                User::create($user);
            }
        }
    }    