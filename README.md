# Announcement API

A beginner-friendly REST API and responsive web interface for creating and managing announcements with scheduled visibility. It uses Java 21, Spring Boot, Spring Data JPA (Hibernate), JDBC with MySQL, HTML, CSS, vanilla JavaScript, Maven, and JUnit.

## What you need

- Java 21
- Maven 3.9 or newer
- MySQL 8 or newer
- Postman (optional, for trying the API)

## Set up MySQL

Start MySQL and create a database:

```sql
CREATE DATABASE announcement_db;
```

The application reads the MySQL connection values from environment variables and does not include source-code credentials. You can use either the JDBC-style variables or the host-style variables below. Set one complete group in your local environment and never commit real credentials:

- `DB_URL` (for example, `jdbc:mysql://localhost:3306/announcement_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC`)
- `DB_USERNAME`
- `DB_PASSWORD`

Alternatively, configure `MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, and `MYSQLPASSWORD`. If both groups are set, `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` take precedence.

For PowerShell, set the JDBC-style variables in the terminal before starting the application. Replace the username and password examples with your own local MySQL account:

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/announcement_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
$env:DB_USERNAME = 'your_mysql_username'
$env:DB_PASSWORD = 'your_mysql_password'
```

Hibernate creates or updates the `announcements` table when the application starts. Hibernate uses the MySQL JDBC driver to communicate with the database.

## Run locally

1. Make sure MySQL is running and the environment variables above are set.
2. Open PowerShell in the project directory.
3. If Maven is installed but `mvn` is not recognized in PowerShell, add its `bin` directory to the current terminal's `PATH`. For the user-local Maven 3.9.11 installation:

   ```powershell
   $env:Path = "$env:LOCALAPPDATA\Programs\Apache Maven\apache-maven-3.9.11\bin;$env:Path"
   ```

4. Start the application:

   ```powershell
   mvn spring-boot:run
   ```

   Keep the terminal open while the application runs. Stop it with `Ctrl+C`.

The frontend is at `http://localhost:8080`; the API is at `http://localhost:8080/api/announcements`.

## Web interface

The self-contained frontend is served by Spring Boot from `src/main/resources/static` and provides:

- A responsive announcement dashboard
- Total, active-now, and scheduled announcement cards
- All, active, scheduled, and expired filters
- Text search with `/` keyboard focus shortcut
- Create and edit forms with character counters
- Inclusive date-range validation
- Custom delete confirmation
- Manual refresh and live API connection status
- Loading animations, empty states, API error states, and toast notifications
- Mobile navigation and responsive table layouts

The UI calls the same REST endpoints used in Postman. It does not require Node.js or a separate frontend build; HTML, CSS, and JavaScript are served directly by Spring Boot.

## Deploy on Vercel

Vercel's Container Runtime (currently in Beta) can run this Spring Boot application from the root `Dockerfile`. The Docker image builds the app with Java 21 and listens on Vercel's default container port (`80`); local runs continue to use port `8080`.

The local MySQL service on your computer cannot be reached by a cloud deployment. Create a hosted MySQL database first, then deploy:

1. Push this project to GitHub and import that repository into Vercel.
2. Select the **Container** framework preset if Vercel does not detect it automatically.
3. Add either `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`, or the five `MYSQL*` variables in the Vercel project's environment-variable settings. Use the hosted database's connection details and credentials; do not put credentials in the repository.
4. Deploy and test `https://YOUR-VERCEL-DOMAIN/api/announcements/visible`.

Review Vercel's Container Runtime availability, limits, and pricing before deploying: [Vercel Container Runtime](https://vercel.com/docs/functions/runtimes/container). Database hosting and pricing are separate from Vercel.

## Run tests

```bash
mvn test
```

The unit tests use a fixed date and a mocked repository, so they do not require a running MySQL server.

## API endpoints

All request and response bodies use JSON. Dates use the `YYYY-MM-DD` format.

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/announcements` | Create an announcement |
| `GET` | `/api/announcements` | List all announcements (including scheduled and expired records) |
| `GET` | `/api/announcements/{id}` | Get one announcement |
| `PUT` | `/api/announcements/{id}` | Replace an announcement |
| `DELETE` | `/api/announcements/{id}` | Delete an announcement |
| `GET` | `/api/announcements/visible` | List announcements visible today |

Successful responses use `201 Created` for `POST`, `200 OK` for `GET` and `PUT`, and `204 No Content` for `DELETE`.

`GET /api/announcements/visible` includes an announcement when `startDate <= today <= endDate`. Its start and end dates are inclusive. This endpoint omits future and expired announcements; the general list endpoint remains available for management.

### Example create request

```http
POST /api/announcements
Content-Type: application/json
```

```json
{
  "title": "Library schedule",
  "message": "The library will close at 6 PM this week.",
  "startDate": "2026-12-12",
  "endDate": "2026-12-20"
}
```

The successful response is `201 Created` and includes the generated ID and timestamps:

```json
{
  "id": 1,
  "title": "Library schedule",
  "message": "The library will close at 6 PM this week.",
  "startDate": "2026-12-12",
  "endDate": "2026-12-20",
  "createdAt": "2026-12-12T09:04:27.827034",
  "updatedAt": "2026-12-12T09:04:27.827034"
}
```

Titles and messages cannot be blank. Titles are limited to 150 characters, messages to 2000 characters, and the end date cannot be earlier than the start date.

Each successful `POST` creates a new announcement, even if its request body matches a previous request. Repeating a `GET` does not change data. Repeating a `PUT` updates the same ID; repeating a `DELETE` returns `404` after the first deletion.

## Error responses

Errors use a JSON body with a timestamp, HTTP status, message, and (for invalid fields) a map of validation errors. Missing announcement IDs return `404`; invalid request data returns `400`.

## Try it in Postman

1. Start the API and open Postman.
2. Send the example `POST` request above to `http://localhost:8080/api/announcements`.
3. Try `GET http://localhost:8080/api/announcements/visible` to see announcements active today.
4. Use the other endpoint paths from the table to retrieve, update, or delete an announcement.

## Try the web interface

1. Start the Spring Boot application.
2. Open `http://localhost:8080`.
3. Create an announcement with the **New announcement** button.
4. Use the status tabs or search box to filter records.
5. Use an announcement's edit or delete button to update or remove it.

The browser preview should show `API connected` once the backend is available. If the API cannot be reached, it shows `API unavailable` and an explanatory empty state.
