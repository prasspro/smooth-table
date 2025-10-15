# SmoothTable.js Laravel Example

This example demonstrates integrating SmoothTable.js with Laravel using server-side data fetching.

## Setup Instructions

1. Install dependencies:
Run `composer install` in this directory to install Laravel and required packages.

2. Configure environment:
- Copy `.env.example` to `.env` in this directory.
- Set database details:
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_database
DB_USERNAME=your_username
DB_PASSWORD=your_password
- Generate app key: `php artisan key:generate`

3. Setup database:
- Run migrations: `php artisan migrate`
- Seed the database with data from `public/users.json`: `php artisan db:seed --class=UserSeeder`
- The seeder assumes a `users` table with columns: id, username, email, full_name, role_name, status, created_at, phone.

4. Run the application:
Run `php artisan serve` to start the development server.

5. Access the app:
Open `http://localhost:8000/users` in your browser.

## Notes
- The table fetches data via AJAX from the `/users` endpoint.
- CSRF protection is enabled using Laravel's CSRF token.
- Ensure `smooth-table.js` and `users.json` are in the `public/` directory.
- For production, configure your web server (e.g., Apache/Nginx) to point to `public/`.

## Troubleshooting
- If data doesn't load, check database connection and table structure.
- Verify `smooth-table.js` is accessible at `/smooth-table.js`.
- Ensure migrations and seeding ran successfully.