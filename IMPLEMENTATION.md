# Detailed Implementation Notes

## Project summary

Announcement API is a standalone full-stack prototype for managing fictional announcements. It stores announcements in MySQL, exposes JSON REST endpoints, and includes a responsive browser UI served from the Spring Boot application. It does not connect to any real company system.

## Technologies

- Java 21
- Spring Boot 3.4.5 and Spring MVC
- Spring Data JPA with Hibernate
- MySQL through MySQL Connector/J and JDBC
- Maven
- JUnit 5 and Mockito
- HTML5, CSS, and vanilla JavaScript
- Spring Boot static resource serving

## Frontend structure

The frontend is intentionally framework-free and located in `src/main/resources/static`:

- `index.html` defines the dashboard, announcement table, create/edit form, delete confirmation, empty states, and status indicators.
- `styles.css` provides the desktop layout, responsive mobile layout, modal styling, status colors, animations, and interaction states.
- `app.js` loads records, calculates active/scheduled/expired status, renders counts and tables, and performs REST create/update/delete operations.

The UI is available at `/` and communicates with `/api/announcements` using the browser `fetch` API. Spring Boot serves it in the same origin as the REST API, so no separate frontend server or CORS configuration is required in a normal application run.

## Frontend behavior

- The dashboard requests `GET /api/announcements` on load and on manual refresh.
- Search and status filters are applied in the browser without additional API requests.
- Active status is defined as `startDate <= today <= endDate`.
- Scheduled and expired states are calculated from the user's local date.
- Create submits `POST /api/announcements`.
- Edit submits `PUT /api/announcements/{id}`.
- Delete submits `DELETE /api/announcements/{id}` after confirmation.
- API errors are extracted from the backend's `ApiError` response and shown in form or toast states.
- The sidebar shows live API availability after loading and refresh operations.
- The `/` shortcut focuses search when no modal is open.
- The UI uses character counters and disables save controls while requests are in progress.

## Request flow and package responsibilities

An HTTP request is handled by the controller, validated against a request DTO, passed to the service, and persisted or retrieved through the repository. The controller returns a response DTO as JSON.

- `controller`: maps HTTP methods and paths to service operations and status codes.
- `service`: applies the announcement date-range rule, delegates persistence, and reports missing records.
- `repository`: provides Spring Data JPA database operations and the query for announcements visible on a given date.
- `entity`: maps the `Announcement` Java object to the `announcements` MySQL table.
- `dto`: defines the request and response JSON schemas.
- `exception`: defines application errors and the global REST error response.
- `static`: contains the browser dashboard, styles, and JavaScript API client.

## Data model

The `Announcement` entity contains:

| Field | Java type | Purpose |
|---|---|---|
| `id` | `Long` | Database-generated identifier |
| `title` | `String` | Required title, maximum 150 characters |
| `message` | `String` | Required message, maximum 2000 characters |
| `startDate` | `LocalDate` | First date on which the item can be visible |
| `endDate` | `LocalDate` | Last date on which the item can be visible |
| `createdAt` | `LocalDateTime` | Set when the entity is inserted |
| `updatedAt` | `LocalDateTime` | Set on insert and refreshed on update |

Hibernate manages the schema with `spring.jpa.hibernate.ddl-auto=update`, which is suitable for this learning prototype. A production system would normally use controlled database migrations.

## API contract

Base path: `/api/announcements`. Requests and responses use JSON; dates use `YYYY-MM-DD`.

| Method and path | Behavior | Success status |
|---|---|---|
| `POST /api/announcements` | Create an announcement and return its generated ID and timestamps | `201 Created` |
| `GET /api/announcements` | List all records, including scheduled and expired records | `200 OK` |
| `GET /api/announcements/{id}` | Return one record | `200 OK` |
| `PUT /api/announcements/{id}` | Replace the record fields for an existing ID | `200 OK` |
| `DELETE /api/announcements/{id}` | Delete an existing record | `204 No Content` |
| `GET /api/announcements/visible` | List announcements active today | `200 OK` |

Each successful `POST` creates a new record, even when its body matches an earlier request. Repeating a `GET` does not change data. Repeating a `PUT` updates the same ID; after a successful `DELETE`, repeating that delete returns `404`.

## Business rules and validation

The visible endpoint uses inclusive date comparisons:

```text
startDate <= today <= endDate
```

Consequently, a future announcement and an expired announcement are omitted from `/visible`. The general list endpoint intentionally returns all records for management.

Bean Validation rejects blank or missing titles and messages, values longer than their documented limits, and missing dates. The service rejects an end date earlier than the start date. Invalid requests return `400 Bad Request`; a missing ID returns `404 Not Found`.

## Error handling

`GlobalExceptionHandler` returns a consistent `ApiError` response with a timestamp, HTTP status, error name, message, and validation-error map when applicable. Malformed JSON or invalid date values return a controlled `400` response.

## Database configuration and credentials

`application.properties` accepts either a JDBC URL through `DB_URL` with credentials from `DB_USERNAME` and `DB_PASSWORD`, or a host configuration using `MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, and `MYSQLPASSWORD`. When both sets are present, the `DB_*` values take precedence. The application has no source-code credential defaults.

For Vercel or another cloud host, use a hosted MySQL database and set one complete configuration group in that host's private environment-variable settings. A MySQL server running only on a developer's computer is not reachable by the cloud deployment.

## Automated tests

Run the unit tests from the project directory:

```powershell
mvn test
```

`AnnouncementServiceTest` uses a fixed `Clock` and a mocked repository, so the unit tests do not require MySQL. The four tests cover:

1. Passing today's date as both inclusive boundaries for the visible-announcement query.
2. Rejecting an end date earlier than the start date.
3. Saving repeated create requests as separate announcement objects.
4. Reporting an error when an announcement ID does not exist.

The latest `mvn test` run completed with **4 tests, 0 failures, and 0 errors**.

## Manual API verification

The API was run locally against MySQL and the following behaviors were exercised:

- Database connection succeeded and Hibernate created the `announcements` table.
- Create, list-all, get-by-ID, update, and delete operations were exercised.
- The visible endpoint included a current announcement and excluded future and expired test announcements.
- An inverted date range and a blank title returned `400`.
- A missing ID returned `404`; deleting an existing record returned `204`.
- Temporary verification records were removed after the checks.

## Frontend verification

The static frontend assets were syntax-checked and reviewed in an integrated browser:

- JavaScript passed `node --check`.
- The dashboard loaded and displayed the summary cards and filter controls.
- The create/edit modal opened with default dates and character counters.
- The modal and close controls use Escape-key and backdrop-dismiss behavior.
- API loading failures display `API unavailable`, an explanatory empty state, and a toast.
- Once Spring Boot is running with a valid MySQL connection, the UI performs the same CRUD operations documented for the REST API.

The frontend itself does not contain backend test doubles or simulated records. Without Spring Boot and MySQL, `/api/announcements` is unavailable and the UI correctly reports that state.

## Vercel deployment preparation and current status

The project includes a root `Dockerfile` for Vercel's Container Runtime, a `.dockerignore`, and `server.port=${PORT:8080}`. The container defaults to port `80` while local runs default to `8080`. The README describes setting database variables in the Vercel project.

The Vercel deployment itself has **not** been completed or verified. It requires a hosted MySQL database and a Vercel deployment configured with either the `DB_*` or `MYSQL*` environment-variable group. Docker was not available locally to build the image; Vercel would build it from the Dockerfile.

## Known environment note

A `mvn clean test` attempt on Windows has sometimes failed while deleting a directory under `target` because of a file lock. The test goal without `clean` passed all four tests. This is a workspace cleanup issue; it was not a failing test assertion.
