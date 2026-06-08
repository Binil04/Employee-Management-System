package com.example.ems.controller;

import com.example.ems.dto.ApiResponse;
import com.example.ems.dto.EmployeeDTO;
import com.example.ems.entity.Employee;
import com.example.ems.service.EmployeeService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * REST Controller for managing employees API requests.
 * Uses standard constructor injection and explicit SLF4J loggers.
 */
@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private static final Logger log = LoggerFactory.getLogger(EmployeeController.class);

    private final EmployeeService employeeService;

    // Explicit constructor injection (instead of Lombok's @RequiredArgsConstructor)
    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    /**
     * GET /api/employees : Retrieves a paginated list of employees matching optional filter criteria.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<Page<Employee>>> getAllEmployees(
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "department", required = false) String department,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size,
            @RequestParam(value = "sortBy", defaultValue = "id") String sortBy,
            @RequestParam(value = "sortDir", defaultValue = "desc") String sortDir) {
        
        log.info("API: GET /api/employees called with filters - search: {}, dept: {}, status: {}", search, department, status);
        Page<Employee> employees = employeeService.getAllEmployees(search, department, status, page, size, sortBy, sortDir);
        return ResponseEntity.ok(ApiResponse.success("Employees retrieved successfully", employees));
    }

    /**
     * GET /api/employees/{id} : Retrieves detailed profile of a single employee.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Employee>> getEmployeeById(@PathVariable Long id) {
        log.info("API: GET /api/employees/{} called", id);
        Employee employee = employeeService.getEmployeeById(id);
        return ResponseEntity.ok(ApiResponse.success("Employee retrieved successfully", employee));
    }

    /**
     * POST /api/employees : Creates a new employee. Validates request body.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<Employee>> createEmployee(@Valid @RequestBody EmployeeDTO employeeDTO) {
        log.info("API: POST /api/employees called for code: {}", employeeDTO.getEmployeeCode());
        Employee employee = employeeService.createEmployee(employeeDTO);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Employee created successfully", employee));
    }

    /**
     * PUT /api/employees/{id} : Updates an existing employee. Validates request body.
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Employee>> updateEmployee(
            @PathVariable Long id,
            @Valid @RequestBody EmployeeDTO employeeDTO) {
        log.info("API: PUT /api/employees/{} called", id);
        Employee employee = employeeService.updateEmployee(id, employeeDTO);
        return ResponseEntity.ok(ApiResponse.success("Employee updated successfully", employee));
    }

    /**
     * DELETE /api/employees/{id} : Deletes an employee by their ID.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteEmployee(@PathVariable Long id) {
        log.info("API: DELETE /api/employees/{} called", id);
        employeeService.deleteEmployee(id);
        return ResponseEntity.ok(ApiResponse.success("Employee deleted successfully"));
    }

    /**
     * GET /api/employees/dashboard : Aggregates statistics for the frontend Dashboard cards and graphs.
     */
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboardStats() {
        log.info("API: GET /api/employees/dashboard called");
        Map<String, Object> stats = employeeService.getDashboardStats();
        return ResponseEntity.ok(ApiResponse.success("Dashboard statistics compiled successfully", stats));
    }
}
