-- Seeding sample employee records
-- Uses INSERT IGNORE to prevent duplicate errors on subsequent runs.

INSERT IGNORE INTO employees (id, employee_code, first_name, last_name, email, phone_number, department, designation, salary, joining_date, status) VALUES
(1, 'EMP-101', 'John', 'Doe', 'john.doe@example.com', '9876543210', 'Engineering', 'Software Engineer', 75000.00, '2023-01-15', 'Active'),
(2, 'EMP-102', 'Jane', 'Smith', 'jane.smith@example.com', '9876543211', 'HR', 'HR Manager', 65000.00, '2022-05-10', 'Active'),
(3, 'EMP-103', 'Robert', 'Johnson', 'robert.j@example.com', '9876543212', 'Sales', 'Sales Director', 90000.00, '2021-03-20', 'Active'),
(4, 'EMP-104', 'Emily', 'Davis', 'emily.davis@example.com', '9876543213', 'Engineering', 'QA Engineer', 60000.00, '2024-02-01', 'Active'),
(5, 'EMP-105', 'Michael', 'Brown', 'michael.b@example.com', '9876543214', 'Finance', 'Financial Analyst', 80000.00, '2020-11-15', 'Inactive'),
(6, 'EMP-106', 'Sarah', 'Wilson', 'sarah.w@example.com', '9876543215', 'Marketing', 'Marketing Specialist', 55000.00, '2023-09-01', 'Active'),
(7, 'EMP-107', 'William', 'Jones', 'william.j@example.com', '9876543216', 'Engineering', 'Tech Lead', 110000.00, '2019-06-15', 'Active'),
(8, 'EMP-108', 'Olivia', 'Taylor', 'olivia.t@example.com', '9876543217', 'HR', 'Recruiter', 48000.00, '2024-04-10', 'Active'),
(9, 'EMP-109', 'David', 'Thomas', 'david.t@example.com', '9876543218', 'Sales', 'Sales Executive', 50000.00, '2023-11-20', 'Active'),
(10, 'EMP-110', 'Sophia', 'White', 'sophia.w@example.com', '9876543219', 'Finance', 'Finance Manager', 95000.00, '2021-08-15', 'Inactive'),
(11, 'EMP-111', 'James', 'Martin', 'james.m@example.com', '9876543220', 'Engineering', 'DevOps Engineer', 85000.00, '2022-10-01', 'Active'),
(12, 'EMP-112', 'Isabella', 'Garcia', 'isabella.g@example.com', '9876543221', 'Marketing', 'Marketing Director', 88000.00, '2022-01-10', 'Active');
