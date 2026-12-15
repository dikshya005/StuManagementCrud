package com.example.CRUDwithOpenCode.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

/**
 * Request payload for creating/updating a student.
 * departmentId selects one existing department; courseIds selects one or more existing courses.
 */
public class StudentRequest {

    @NotBlank(message = "Name must not be blank")
    private String name;

    @NotBlank(message = "Email must not be blank")
    @Email(message = "Email must be a valid email address")
    private String email;

    @NotBlank(message = "Address must not be blank")
    private String address;

    @NotNull(message = "Department is required")
    private Long departmentId;

    @NotEmpty(message = "At least one course must be selected")
    private List<Long> courseIds;

    public StudentRequest() {
    }

    public StudentRequest(String name, String email, String address, Long departmentId, List<Long> courseIds) {
        this.name = name;
        this.email = email;
        this.address = address;
        this.departmentId = departmentId;
        this.courseIds = courseIds;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
    public List<Long> getCourseIds() { return courseIds; }
    public void setCourseIds(List<Long> courseIds) { this.courseIds = courseIds; }
}
