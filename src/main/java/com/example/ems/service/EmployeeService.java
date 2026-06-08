package com.example.ems.service;

import com.example.ems.entity.Employee;
import com.example.ems.dto.EmployeeDTO;
import org.springframework.data.domain.Page;

import java.util.Map;

/**
 * Service interface defining business logic operations for Employee records.
 */
public interface EmployeeService {

    /**
     * Retrieves a paginated, sorted, and filtered list of employees.
     */
    Page<Employee> getAllEmployees(String search, String department, String status, 
                                   int page, int size, String sortBy, String sortDir);

    /**
     * Retrieves a single employee by their database ID.
     */
    Employee getEmployeeById(Long id);

    /**
     * Creates a new employee record.
     */
    Employee createEmployee(EmployeeDTO employeeDTO);

    /**
     * Updates an existing employee record.
     */
    Employee updateEmployee(Long id, EmployeeDTO employeeDTO);

    /**
     * Deletes an employee by their database ID.
     */
    void deleteEmployee(Long id);

    /**
     * Retrieves statistical data for the dashboard.
     */
    Map<String, Object> getDashboardStats();
}
