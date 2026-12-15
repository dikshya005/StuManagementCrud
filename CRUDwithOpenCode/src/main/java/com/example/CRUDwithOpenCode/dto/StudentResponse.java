package com.example.CRUDwithOpenCode.dto;

import java.util.List;

/**
 * Response payload for a student. id is the auto-generated primary key (student ID).
 */
public class StudentResponse {

    private Long id;
    private String name;
    private String email;
    private String address;
    private DepartmentResponse department;
    private List<CourseResponse> courses;

    public StudentResponse() {
    }

    public StudentResponse(Long id, String name, String email, String address,
                           DepartmentResponse department, List<CourseResponse> courses) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.address = address;
        this.department = department;
        this.courses = courses;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public DepartmentResponse getDepartment() { return department; }
    public void setDepartment(DepartmentResponse department) { this.department = department; }
    public List<CourseResponse> getCourses() { return courses; }
    public void setCourses(List<CourseResponse> courses) { this.courses = courses; }
}
