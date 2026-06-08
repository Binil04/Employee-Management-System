package com.example.ems.service;

import com.example.ems.dto.EmployeeDTO;
import com.example.ems.entity.Employee;
import com.example.ems.exception.DuplicateCodeException;
import com.example.ems.exception.ResourceNotFoundException;
import com.example.ems.repository.EmployeeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Service implementation for managing employee records and business logic.
 * Uses standard constructor injection and explicit SLF4J loggers.
 */
@Service
public class EmployeeServiceImpl implements EmployeeService {

    private static final Logger log = LoggerFactory.getLogger(EmployeeServiceImpl.class);

    private final EmployeeRepository employeeRepository;

    // Explicit constructor injection (instead of Lombok's @RequiredArgsConstructor)
    public EmployeeServiceImpl(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Employee> getAllEmployees(String search, String department, String status,
                                           int page, int size, String sortBy, String sortDir) {
        log.info("Fetching employees list. Search: '{}', Dept: '{}', Status: '{}', Page: {}, Size: {}, SortBy: {}, SortDir: {}",
                search, department, status, page, size, sortBy, sortDir);

        // Standardise empty values to null for cleaner database filtering queries
        String processedSearch = (search == null || search.trim().isEmpty()) ? null : search.trim();
        String processedDept = (department == null || department.trim().isEmpty()) ? null : department.trim();
        String processedStatus = (status == null || status.trim().isEmpty()) ? null : status.trim();

        // Create sorting criteria
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name()) ?
                Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();

        // Build pagination requested page
        Pageable pageable = PageRequest.of(page, size, sort);

        return employeeRepository.findByFilters(processedSearch, processedDept, processedStatus, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public Employee getEmployeeById(Long id) {
        log.info("Fetching employee with ID: {}", id);
        return employeeRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("Employee with ID {} not found", id);
                    return new ResourceNotFoundException("Employee not found with ID: " + id);
                });
    }

    @Override
    @Transactional
    public Employee createEmployee(EmployeeDTO employeeDTO) {
        log.info("Creating new employee with code: {}", employeeDTO.getEmployeeCode());

        // Validate uniqueness of employee code
        if (employeeRepository.existsByEmployeeCode(employeeDTO.getEmployeeCode())) {
            log.warn("Employee code {} already exists", employeeDTO.getEmployeeCode());
            throw new DuplicateCodeException("Employee code '" + employeeDTO.getEmployeeCode() + "' is already assigned to another employee");
        }

        // Map DTO to Entity
        Employee employee = Employee.builder()
                .employeeCode(employeeDTO.getEmployeeCode())
                .firstName(employeeDTO.getFirstName())
                .lastName(employeeDTO.getLastName())
                .email(employeeDTO.getEmail())
                .phoneNumber(employeeDTO.getPhoneNumber())
                .department(employeeDTO.getDepartment())
                .designation(employeeDTO.getDesignation())
                .salary(employeeDTO.getSalary())
                .joiningDate(employeeDTO.getJoiningDate())
                .status(employeeDTO.getStatus())
                .build();

        Employee savedEmployee = employeeRepository.save(employee);
        log.info("Successfully created employee with ID: {}", savedEmployee.getId());
        return savedEmployee;
    }

    @Override
    @Transactional
    public Employee updateEmployee(Long id, EmployeeDTO employeeDTO) {
        log.info("Updating employee with ID: {}", id);

        // Fetch existing employee or throw 404
        Employee existingEmployee = getEmployeeById(id);

        // If the code is changing, verify the new code is unique
        if (!existingEmployee.getEmployeeCode().equalsIgnoreCase(employeeDTO.getEmployeeCode())) {
            if (employeeRepository.existsByEmployeeCode(employeeDTO.getEmployeeCode())) {
                log.warn("Employee code {} already exists during update", employeeDTO.getEmployeeCode());
                throw new DuplicateCodeException("Employee code '" + employeeDTO.getEmployeeCode() + "' is already assigned to another employee");
            }
        }

        // Map DTO values to the managed entity
        existingEmployee.setEmployeeCode(employeeDTO.getEmployeeCode());
        existingEmployee.setFirstName(employeeDTO.getFirstName());
        existingEmployee.setLastName(employeeDTO.getLastName());
        existingEmployee.setEmail(employeeDTO.getEmail());
        existingEmployee.setPhoneNumber(employeeDTO.getPhoneNumber());
        existingEmployee.setDepartment(employeeDTO.getDepartment());
        existingEmployee.setDesignation(employeeDTO.getDesignation());
        existingEmployee.setSalary(employeeDTO.getSalary());
        existingEmployee.setJoiningDate(employeeDTO.getJoiningDate());
        existingEmployee.setStatus(employeeDTO.getStatus());

        Employee updatedEmployee = employeeRepository.save(existingEmployee);
        log.info("Successfully updated employee with ID: {}", updatedEmployee.getId());
        return updatedEmployee;
    }

    @Override
    @Transactional
    public void deleteEmployee(Long id) {
        log.info("Deleting employee with ID: {}", id);
        
        // Fetch existing or throw 404 to ensure user feedback
        Employee employee = getEmployeeById(id);
        employeeRepository.delete(employee);
        
        log.info("Successfully deleted employee with ID: {}", id);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getDashboardStats() {
        log.info("Compiling dashboard statistics");

        long totalEmployees = employeeRepository.count();
        long activeEmployees = employeeRepository.countByStatus("Active");
        long inactiveEmployees = employeeRepository.countByStatus("Inactive");

        // Parse department aggregation query results
        Map<String, Long> departmentSummary = new HashMap<>();
        List<Object[]> deptCounts = employeeRepository.countEmployeesByDepartment();
        for (Object[] row : deptCounts) {
            String department = (String) row[0];
            Long count = (Long) row[1];
            departmentSummary.put(department, count);
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalEmployees", totalEmployees);
        stats.put("activeEmployees", activeEmployees);
        stats.put("inactiveEmployees", inactiveEmployees);
        stats.put("departmentSummary", departmentSummary);

        log.debug("Compiled dashboard stats: {}", stats);
        return stats;
    }
}
