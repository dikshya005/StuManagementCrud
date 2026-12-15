package com.example.CRUDwithOpenCode.mapper;

import com.example.CRUDwithOpenCode.dto.CourseResponse;
import com.example.CRUDwithOpenCode.dto.DepartmentResponse;
import com.example.CRUDwithOpenCode.dto.StudentRequest;
import com.example.CRUDwithOpenCode.dto.StudentResponse;
import com.example.CRUDwithOpenCode.entity.Course;
import com.example.CRUDwithOpenCode.entity.Department;
import com.example.CRUDwithOpenCode.entity.Student;
import org.springframework.stereotype.Component;

import java.util.Comparator;
import java.util.List;
import java.util.Set;

@Component
public class StudentMapper {

    public DepartmentResponse toResponse(Department department) {
        if (department == null) return null;
        return new DepartmentResponse(department.getId(), department.getName());
    }

    public CourseResponse toResponse(Course course) {
        return new CourseResponse(course.getId(), course.getName());
    }

    public Student toEntity(StudentRequest request, Department department, Set<Course> courses) {
        Student student = new Student();
        apply(student, request, department, courses);
        return student;
    }

    public void updateEntity(StudentRequest request, Student student, Department department, Set<Course> courses) {
        apply(student, request, department, courses);
    }

    public StudentResponse toResponse(Student student) {
        DepartmentResponse dept = toResponse(student.getDepartment());
        List<CourseResponse> courseResponses = student.getCourses().stream()
                .map(this::toResponse)
                .sorted(Comparator.comparing(CourseResponse::getName, String.CASE_INSENSITIVE_ORDER))
                .toList();
        return new StudentResponse(
                student.getId(),
                student.getName(),
                student.getEmail(),
                student.getAddress(),
                dept,
                courseResponses);
    }

    private void apply(Student student, StudentRequest request, Department department, Set<Course> courses) {
        student.setName(request.getName());
        student.setEmail(request.getEmail());
        student.setAddress(request.getAddress());
        student.setDepartment(department);
        student.setCourses(courses);
    }
}
