# Implementation notes

## Project structure

The Java source is under `src/main/java/com/example/announcementapi`:

- `controller`: receives HTTP requests and returns responses.
- `service`: contains the application and date-range rules.
- `repository`: provides database access through Spring Data JPA.
- `entity`: defines the Hibernate-managed `Announcement` table.
- `dto`: defines request and response data shapes.
- `exception`: contains application exceptions and consistent API error responses.

`AnnouncementApiApplication` starts Spring Boot and provides a `Clock` bean. The clock makes the current-date behavior deterministic in tests.

## Scheduled visibility

The visible-announcements repository query requires the start date to be on or before today and the end date to be on or after today. Those inclusive comparisons prevent future and expired records from appearing in the visible endpoint. The general list and ID endpoints are management endpoints and can also retrieve scheduled or expired records.

## Persistence

Spring Data JPA uses Hibernate as its JPA implementation. Hibernate issues SQL through JDBC, and MySQL Connector/J is the JDBC driver. `createdAt` and `updatedAt` are set by the entity lifecycle callbacks.
Database credentials are supplied through the `DB_USERNAME` and `DB_PASSWORD` environment variables rather than stored in project files.

## Validation and errors

Bean Validation checks required title, message, and dates as well as text length. The service additionally rejects an end date earlier than the start date. The global exception handler returns `400` for invalid input and `404` when an ID does not exist.

## Tests

`AnnouncementServiceTest` covers inclusive visible-date lookup, invalid date ranges, and missing records. The repository is mocked, so these tests do not need MySQL.

Each create request is treated as a new resource. Repeating the same create request therefore results in separate persisted announcement records.
