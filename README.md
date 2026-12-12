# Announcement API

A beginner-friendly REST API for creating and managing announcements with scheduled visibility. It uses Java 21, Spring Boot, Spring Data JPA (Hibernate), JDBC with MySQL, Maven, and JUnit.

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

The database URL defaults to a local MySQL database. The username and password are required environment variables; the application does not include default database credentials. Set these values in your local environment and never commit real credentials:

- `DB_URL` (example: `jdbc:mysql://localhost:3306/announcement_db`)
- `DB_USERNAME`
- `DB_PASSWORD`

For PowerShell, set the variables in the terminal before starting the application. Replace the username and password examples with your own local MySQL account:

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/announcement_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
$env:DB_USERNAME = 'your_mysql_username'
$env:DB_PASSWORD = 'your_mysql_password'
```

Hibernate creates or updates the `announcements` table when the application starts. Hibernate uses the MySQL JDBC driver to communicate with the database.

## Run the application

From the project directory:

```bash
mvn spring-boot:run
```

The API is available at `http://localhost:8080`.

## Deploy on Vercel

Vercel's Container Runtime (currently in Beta) can run this Spring Boot application from the root `Dockerfile`. The Docker image builds the app with Java 21 and listens on Vercel's default container port (`80`); local runs continue to use port `8080`.

The local MySQL service on your computer cannot be reached by a cloud deployment. Create a hosted MySQL database first, then deploy:

1. Push this project to GitHub and import that repository into Vercel.
2. Select the **Container** framework preset if Vercel does not detect it automatically.
3. Add `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` in the Vercel project's environment-variable settings. Use the hosted database's JDBC URL and credentials; do not put credentials in the repository.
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
