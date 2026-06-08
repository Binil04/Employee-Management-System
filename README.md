# Full Stack Employee Management System (EMS Portal)

A professional, full-featured **Employee Management System** built with **Java Spring Boot**, **MySQL**, **HTML5**, **CSS3 (Custom Dark Theme)**, **JavaScript**, and **Bootstrap 5**. Designed with a clean layered architecture, robust validation constraints, standardized REST response models, and an interactive frontend dashboard.

---

## 🚀 Features

### Backend Features (Spring Boot & MySQL)
- **Layered Architecture**: Strictly follows Controller, Service, Repository, and Entity layers for code separation.
- **RESTful Endpoints**: Adheres to REST design guidelines, returning standardized JSON payloads.
- **Jakarta Input Validation**: Sanitizes inputs at the REST controller boundary using standard annotations (`@NotBlank`, `@Email`, `@Min`, `@PastOrPresent`, etc.).
- **Global Exception Handling**: Custom handler (`@RestControllerAdvice`) maps system exceptions into unified error structures.
- **Custom Exceptions**: Defines domain-specific exceptions like `ResourceNotFoundException` and `DuplicateCodeException`.
- **Database Indexing & Seeding**: Auto-creates/updates tables and runs schema definitions on start.
- **SLF4J Logging**: Consistent logging across all architectural layers.

### Frontend Features (HTML, CSS, JS & Bootstrap 5)
- **Single Page Application (SPA)**: Tab-navigation transitions between pages smoothly using CSS keyframe animations.
- **Interactive Dashboard**:
  - Metric counters for **Total**, **Active**, and **Inactive** employees.
  - Progress bar distribution list displaying workforce percentages by department.
- **Dynamic Employee Directory Table**:
  - **Live Search**: Search by name.
  - **Filters**: Filter by department and active/inactive status.
  - **Click-to-Sort Columns**: Click headers to sort employees dynamically.
  - **Pagination**: Navigate pages and select records per page (5, 10, 25, 50).
- **CRUD Operations**:
  - Add employee with full live client-side validation.
  - Pre-populate and edit profile details.
  - Read full profile card details inside a modal.
  - Delete records safely via custom confirmation alerts.
- **Premium Aesthetics**: Custom slate dark theme (`#0f172a`), micro-animations on hover, responsive grid layouts, and custom Google Fonts (Inter).
- **Toast Notifications**: Interactive toast alerts displaying success and error messages.

---

## 🛠️ Technology Stack
- **Backend Framework**: Spring Boot 3.2.5 (Java 17+)
- **ORM / Persistence**: Spring Data JPA & Hibernate
- **Database**: MySQL 8.x
- **Build & Dependency Management**: Apache Maven 3.9.x
- **Boilerplate Reduction**: Project Lombok
- **Frontend Design**: Bootstrap 5.3.3 & Bootstrap Icons
- **Frontend Core**: HTML5, Vanilla JavaScript, Custom CSS3
- **Typography**: Inter (Google Fonts)

---

## 📂 Project Structure

```
employee-management-system/
├── pom.xml                                   # Maven configuration
├── README.md                                 # Documentation
├── src/
│   ├── main/
│   │   ├── java/com/example/ems/
│   │   │   ├── EmsApplication.java           # Spring Boot startup class
│   │   │   ├── entity/
│   │   │   │   └── Employee.java             # Database JPA Entity mapping
│   │   │   ├── repository/
│   │   │   │   └── EmployeeRepository.java   # Spring Data JPA interface
│   │   │   ├── dto/
│   │   │   │   ├── EmployeeDTO.java          # Validation schema DTO
│   │   │   │   └── ApiResponse.java          # Standard API wrapper
│   │   │   ├── exception/
│   │   │   │   ├── ResourceNotFoundException.java
│   │   │   │   ├── DuplicateCodeException.java
│   │   │   │   └── GlobalExceptionHandler.java# Intercepts exceptions
│   │   │   ├── service/
│   │   │   │   ├── EmployeeService.java      # Service layer contract
│   │   │   │   └── EmployeeServiceImpl.java  # Business logic & aggregates
│   │   │   └── controller/
│   │   │       ├── EmployeeController.java   # JSON REST APIs
│   │   │       └── ViewController.java       # Page router
│   │   └── resources/
│   │       ├── application.properties        # App properties (port, db creds)
│   │       ├── schema.sql                    # SQL database schema
│   │       ├── data.sql                      # SQL database seeding script
│   │       └── static/
│   │           ├── index.html                # Main SPA web UI
│   │           ├── css/
│   │           │   └── styles.css            # Slate dark mode styles
│   │           └── js/
│   │               └── app.js                # Frontend REST handler
```

---

## 🗄️ Database Setup

1. **Start MySQL Server**: Ensure your local MySQL service is running on port `3306`.
2. **Create Database**: Open your MySQL CLI or manager (like Workbench or DBeaver) and run:
   ```sql
   CREATE DATABASE ems_db;
   ```
3. **Auto Schema creation**: Spring Boot is configured to automatically run `schema.sql` and `data.sql` from the `src/main/resources` folder on startup. It will create the `employees` table and seed 12 sample employee rows.
4. **Manual Import (Optional)**: If you prefer to seed manually, the contents are available in [schema.sql](src/main/resources/schema.sql) and [data.sql](src/main/resources/data.sql).

---

## ⚙️ Configuration & Running

### 1. Update Connection Credentials
Open `src/main/resources/application.properties` and edit the MySQL password (and username if necessary) to match your environment:
```properties
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

### 2. Run the Application
You can run the application directly from the root directory using Maven:
```bash
# Clean project and compile resources
mvn clean compile

# Launch the Spring Boot server
mvn spring-boot:run
```

The application will launch on port `8080`.
Open your browser and navigate to: **`http://localhost:8080/`**

---

## 🔌 API Documentation

All REST responses follow a standard wrapper structure:
```json
{
  "success": true,
  "message": "Message detailing operation result",
  "data": {},
  "errors": null,
  "timestamp": "2026-06-06T21:55:00"
}
```

### Endpoints List

#### 1. Retrieve Dashboard Aggregates
- **Endpoint**: `GET /api/employees/dashboard`
- **Response Payload (`data`)**:
  ```json
  {
    "totalEmployees": 12,
    "activeEmployees": 10,
    "inactiveEmployees": 2,
    "departmentSummary": {
      "Engineering": 4,
      "HR": 2,
      "Sales": 2,
      "Finance": 2,
      "Marketing": 2
    }
  }
  ```

#### 2. Get Employees (Paginated & Filtered)
- **Endpoint**: `GET /api/employees`
- **Query Parameters**:
  - `search`: Filter by name (optional)
  - `department`: Filter by department (optional)
  - `status`: Filter by status (`Active` / `Inactive`) (optional)
  - `page`: Page index (default `0`)
  - `size`: Page size (default `10`)
  - `sortBy`: Column name (default `id`)
  - `sortDir`: Sort direction (`asc` / `desc`) (default `desc`)

#### 3. Get Employee Details
- **Endpoint**: `GET /api/employees/{id}`
- **Example**: `GET /api/employees/1`

#### 4. Create Employee
- **Endpoint**: `POST /api/employees`
- **Request Body**:
  ```json
  {
    "employeeCode": "EMP-113",
    "firstName": "Alex",
    "lastName": "Hales",
    "email": "alex.h@example.com",
    "phoneNumber": "9876543222",
    "department": "Engineering",
    "designation": "Staff Engineer",
    "salary": 125000.00,
    "joiningDate": "2024-05-15",
    "status": "Active"
  }
  ```

#### 5. Update Employee
- **Endpoint**: `PUT /api/employees/{id}`
- **Request Body**: Same schema as Create. Note that `employeeCode` cannot be changed to a code already owned by another employee.

#### 6. Delete Employee
- **Endpoint**: `DELETE /api/employees/{id}`

---

## 📸 Screenshots

*Ensure you capture screenshots for these sections when submitting:*
1. **Dashboard Overview**: Showing Total, Active, Inactive cards and the Department workforce summary progress bars.
2. **Employee Directory Table**: Illustrating pagination, column headers, and filters.
3. **Add Employee Page**: Demonstrating client-side warning cues when fields fail validations.
4. **Employee Profile Details Modal**: Showing the detailed view profile card.
5. **Delete Confirmation Dialog**: Styled warnings when deleting a record.

---

## 🧠 Challenges Faced & Learning Outcomes

### Challenges Faced
1. **Handling Unique Constraints Gracefully**: Managing the uniqueness of `employee_code` during updates. If an employee updates their profile but changes their email or salary without altering their code, the DB shouldn't trigger duplicate errors. We solved this by checking if the code is changing, and only performing exists validations if the code is different from the original value.
2. **Unified REST Exception Mapping**: Translating raw hibernate validation errors into clean JSON payloads. Overriding `handleMethodArgumentNotValid` in the global exception handler allowed us to loop through validation errors and construct field-by-field messages to display on the client UI.
3. **MySQL Automatic Database Creation**: Configuring the Hibernate datasource URL to automatically run `createDatabaseIfNotExist=true` so that the application creates `ems_db` automatically if the user hasn't already created it.

### Learning Outcomes
1. **Decoupled Architecture with DTOs**: Utilizing DTOs (`EmployeeDTO`) rather than exposing entity model definitions (`Employee`) to clean database fields from external user inputs.
2. **Dynamic Pagination & Filtering in JPQL**: Combining search filters and pagination bounds inside a single repository query (`findByFilters`) to support efficient server-side pagination.
3. **State Management in Vanilla JS**: Designing a clean state object to synchronize pagination, sorting, and search keywords without needing heavy libraries like React.
