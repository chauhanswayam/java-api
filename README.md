# Expense Tracker REST API

A Java 17 + Spring Boot + MySQL REST API for recording and summarizing expenses.

## Requirements
- JDK 17 or later
- Maven 3.6+
- MySQL 8+
- Postman (for testing)

## 1. Create the database
Run this in MySQL Workbench:

```sql
CREATE DATABASE expense_tracker;
```

The application can also create the database if the MySQL user has permission, because the JDBC URL includes `createDatabaseIfNotExist=true`.

## 2. Configure database credentials
Open `src/main/resources/application.properties` and change the default password placeholder, or set environment variables:

- `DB_URL` (optional; default `jdbc:mysql://localhost:3306/expense_tracker?createDatabaseIfNotExist=true`)
- `DB_USERNAME` (default `root`)
- `DB_PASSWORD` (default `change_me`)

Do not commit real database passwords to a public repository.

## 3. Run the application
From the project root:

```bash
mvn spring-boot:run
```

Or build a JAR:

```bash
mvn clean package
java -jar target/expense-tracker-1.0.0.jar
```

The API runs at `http://localhost:8080`.

## API endpoints

Base URL: `http://localhost:8080/api/expenses`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/expenses` | Create an expense |
| GET | `/api/expenses` | List all expenses |
| GET | `/api/expenses/{id}` | Get one expense |
| PUT | `/api/expenses/{id}` | Update an expense |
| DELETE | `/api/expenses/{id}` | Delete an expense |
| GET | `/api/expenses/category/{category}` | Filter by category |
| GET | `/api/expenses/filter?startDate=2026-01-01&endDate=2026-01-31` | Filter by date range |
| GET | `/api/expenses/summary/total` | Total of all expenses |
| GET | `/api/expenses/summary/monthly?year=2026&month=1` | Total for a month |
| GET | `/api/expenses/summary/category` | Total grouped by category |

## Example: Create expense

Request:
- Method: `POST`
- URL: `http://localhost:8080/api/expenses`
- Header: `Content-Type: application/json`
- Body (raw JSON):

```json
{
  "title": "Lunch",
  "amount": 180.50,
  "category": "Food",
  "description": "Lunch with friends",
  "expenseDate": "2026-12-13"
}
```

Example response (the generated ID may differ):

```json
{
  "id": 1,
  "title": "Lunch",
  "amount": 180.50,
  "category": "Food",
  "description": "Lunch with friends",
  "expenseDate": "2026-12-13"
}
```

## Other Postman examples

### Get all
`GET http://localhost:8080/api/expenses`

### Get by ID
`GET http://localhost:8080/api/expenses/1`

### Update
`PUT http://localhost:8080/api/expenses/1`

Body:
```json
{
  "title": "Lunch and coffee",
  "amount": 230.00,
  "category": "Food",
  "description": "Updated amount",
  "expenseDate": "2026-12-13"
}
```

### Delete
`DELETE http://localhost:8080/api/expenses/1`

### Category filter
`GET http://localhost:8080/api/expenses/category/Food`

### Date range
`GET http://localhost:8080/api/expenses/filter?startDate=2026-12-01&endDate=2026-12-31`

### Total
`GET http://localhost:8080/api/expenses/summary/total`

### Monthly summary
`GET http://localhost:8080/api/expenses/summary/monthly?year=2026&month=12`

### Category summary
`GET http://localhost:8080/api/expenses/summary/category`

## Project structure

```text
expense-tracker/
├── database/
│   └── expense_tracker.sql
├── src/main/java/com/expensetracker/
│   ├── ExpenseTrackerApplication.java
│   ├── controller/ExpenseController.java
│   ├── entity/Expense.java
│   ├── exception/GlobalExceptionHandler.java
│   ├── repository/ExpenseRepository.java
│   └── service/
│       ├── ExpenseNotFoundException.java
│       └── ExpenseService.java
└── src/main/resources/application.properties
```

## Notes
- `BigDecimal` is used for money values to avoid floating-point rounding errors.
- JPA creates/updates the `expenses` table automatically (`ddl-auto=update`).
- This is an educational starter API. It does not include user accounts, authentication, authorization, or production deployment hardening.
