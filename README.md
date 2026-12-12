# 📢 Announcement API

A simple and user-friendly web application to create, manage, and schedule announcements.

This project allows users to publish important information, update existing announcements, and control when announcements should be displayed.

## 🛠️ Technologies Used

- **Java 21** – Backend development
- **Spring Boot** – Building REST APIs
- **Hibernate & Spring Data JPA** – Database operations
- **JDBC & MySQL** – Database connectivity and storage
- **HTML, CSS & JavaScript** – Frontend development
- **Maven** – Dependency management
- **JUnit** – Application testing
- **Docker** – Containerization

## ✨ Key Features

- 📌 Create new announcements.
- 📋 View all announcements.
- ✏️ Edit announcement details.
- 🗑️ Delete announcements.
- 📅 Schedule announcements using start and end dates.
- 🟢 View currently active announcements.
- 🔍 Search and filter announcements.
- 📱 Responsive design for desktop and mobile.
- 🔔 Display success and error notifications.

## ⚙️ Requirements

Before running the project, install:

- Java 21
- Maven 3.9+
- MySQL 8+
- Postman (optional)

## 🗄️ Database Setup

1. Start your MySQL server.
2. Create a database using:

```sql
CREATE DATABASE announcement_db;
```

3. Configure your database connection using environment variables:

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/announcement_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
$env:DB_USERNAME = 'your_mysql_username'
$env:DB_PASSWORD = 'your_mysql_password'
```

Replace the username and password with your MySQL credentials.

The application uses Hibernate to automatically create or update the required database table.

**Note:** Never upload your actual database credentials to GitHub.

## 🚀 Steps to Run the Project

**Step 1: Open PowerShell**

Open PowerShell on your computer.

**Step 2: Navigate to the Project Folder**

```powershell
cd "C:\Users\alled\OneDrive\Desktop\Announcement API"
```

**Step 3: Configure Maven Path**

```powershell
$env:Path = "$env:LOCALAPPDATA\Programs\Apache Maven\apache-maven-3.9.11\bin;$env:Path"
```

**Step 4: Configure MySQL**

Make sure MySQL is running and set your database environment variables:

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/announcement_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
$env:DB_USERNAME = 'your_mysql_username'
$env:DB_PASSWORD = 'your_mysql_password'
```

**Step 5: Start the Application**

Run the following command:

```powershell
mvn spring-boot:run
```

Wait until the application starts successfully.

**Step 6: Open the Application**

Open your browser and visit:

http://localhost:8080

**Step 7: Stop the Application**

Press `Ctrl + C` in PowerShell to stop the application.

**Note:** Replace the MySQL username and password with your own details. The frontend and backend run together through Spring Boot, so no separate frontend server or Node.js installation is required.

## 🌐 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/announcements` | Create announcement |
| GET | `/api/announcements` | View all announcements |
| GET | `/api/announcements/{id}` | View announcement by ID |
| PUT | `/api/announcements/{id}` | Update announcement |
| DELETE | `/api/announcements/{id}` | Delete announcement |
| GET | `/api/announcements/visible` | View active announcements |

## 📝 Sample Announcement

Example request:

```json
{
  "title": "Library Schedule",
  "message": "The library will close at 6 PM this week.",
  "startDate": "2026-12-12",
  "endDate": "2026-12-20"
}
```

The system checks the dates automatically:

- **Scheduled:** Announcement start date is in the future.
- **Active:** Today's date is between the start and end dates.
- **Expired:** Announcement end date has passed.

Both start and end dates are included in the active period.

## 🧪 Run Tests

To execute the project tests, run:

```bash
mvn test
```

JUnit tests check the application logic without requiring a running MySQL server.

## ☁️ Deployment

The project can be deployed using Docker and Vercel Container Runtime.

Basic deployment steps:

1. Push the project to GitHub.
2. Import the GitHub repository into Vercel.
3. Configure the hosted MySQL database credentials.
4. Set the required environment variables.
5. Deploy the application and test the API.

**Note:** Vercel Container Runtime is a Beta feature. Check its availability, limits, and pricing before deployment. A hosted MySQL database is also required.

## 🎯 Project Objective

The main objective of this project is to make announcement management simple and efficient.

For example, a college can publish examination schedules, event updates, holiday notices, and other important information. Students can view announcements during their valid dates without needing manual updates.

---

**Built with Java, Spring Boot and MySQL ❤️**
