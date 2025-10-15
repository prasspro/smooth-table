# SmoothTable.js CodeIgniter 4 Example

This example demonstrates integrating SmoothTable.js with CodeIgniter 4 using server-side data fetching.

## Setup Instructions

1. Install dependencies:
Run `composer install` in this directory to install CodeIgniter 4 and required packages.

2. Configure database:
- Copy `app/.env` from a standard CodeIgniter 4 setup or create a new one.
- Set database details:
database.default.hostname = localhost
database.default.database = your_database
database.default.username = your_username
database.default.password = your_password
database.default.DBDriver = MySQLi
- Create a `users` table with columns: id, username, email, full_name, role_name, status, created_at, phone.
- Import data from `public/users.json` into the `users` table using a SQL tool or seeder.

3. Run the application:
Run `php spark serve` to start the development server.

4. Access the app:
Open `http://localhost:8080/users` in your browser.

## Notes
- The table fetches data via AJAX from the `/users` endpoint.
- CSRF protection is enabled using CodeIgniter's CSRF token.
- Ensure `smooth-table.js` and `users.json` are in the `public/` directory.
- For production, configure your web server (e.g., Apache/Nginx) to point to `public/`.

## Troubleshooting
- If data doesn't load, check database connection and table structure.
- Verify `smooth-table.js` is accessible at `/smooth-table.js`.