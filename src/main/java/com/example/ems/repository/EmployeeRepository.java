package com.example.ems.repository;

import com.example.ems.entity.Employee;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository layer interface for Employee database operations.
 * Extends JpaRepository to inherit standard CRUD operations.
 */
@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    /**
     * Finds an employee by their unique employee code.
     */
    Optional<Employee> findByEmployeeCode(String employeeCode);

    /**
     * Checks if an employee with the given code already exists.
     * Useful for validation during creation.
     */
    boolean existsByEmployeeCode(String employeeCode);

    /**
     * Custom JPQL query to filter employees with search term, department, and status.
     * Supports search by name (first name or last name case-insensitive).
     * Includes full pagination and sorting support.
     */
    @Query("SELECT e FROM Employee e WHERE " +
            "(:search IS NULL OR LOWER(e.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(e.lastName) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
            "(:department IS NULL OR e.department = :department) AND " +
            "(:status IS NULL OR e.status = :status)")
    Page<Employee> findByFilters(
            @Param("search") String search,
            @Param("department") String department,
            @Param("status") String status,
            Pageable pageable
    );

    /**
     * Helper query to count employees by their status (Active/Inactive).
     * Used for Dashboard metrics.
     */
    long countByStatus(String status);

    /**
     * Aggregates employees to count them by department.
     * Returns a list of object arrays where index 0 is department name and index 1 is count.
     * Used for the Dashboard department summary.
     */
    @Query("SELECT e.department, COUNT(e) FROM Employee e GROUP BY e.department")
    List<Object[]> countEmployeesByDepartment();
}
