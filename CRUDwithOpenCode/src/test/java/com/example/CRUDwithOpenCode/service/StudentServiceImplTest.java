package com.example.CRUDwithOpenCode.service;

import com.example.CRUDwithOpenCode.dto.CourseResponse;
import com.example.CRUDwithOpenCode.dto.DepartmentResponse;
import com.example.CRUDwithOpenCode.dto.StudentRequest;
import com.example.CRUDwithOpenCode.dto.StudentResponse;
import com.example.CRUDwithOpenCode.entity.Course;
import com.example.CRUDwithOpenCode.entity.Department;
import com.example.CRUDwithOpenCode.entity.Student;
import com.example.CRUDwithOpenCode.exception.ResourceNotFoundException;
import com.example.CRUDwithOpenCode.mapper.StudentMapper;
import com.example.CRUDwithOpenCode.repository.CourseRepository;
import com.example.CRUDwithOpenCode.repository.DepartmentRepository;
import com.example.CRUDwithOpenCode.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentServiceImplTest {

    @Mock private StudentRepository studentRepository;
    @Mock private DepartmentRepository departmentRepository;
    @Mock private CourseRepository courseRepository;
    @Mock private StudentMapper studentMapper;

    @InjectMocks
    private StudentServiceImpl studentService;

    @Test
    void createStudent_returnsResponseFromSavedStudent() {
        StudentRequest request = new StudentRequest("Ann", "ann@example.com", "1 Main St", 10L, List.of(100L, 101L));
        Department dept = new Department("CS"); dept.setId(10L);
        Course c1 = new Course("Math"); c1.setId(100L);
        Course c2 = new Course("Physics"); c2.setId(101L);
        Set<Course> courses = Set.of(c1, c2);

        Student entity = new Student();
        Student saved = new Student(); saved.setId(1L);

        when(departmentRepository.findById(10L)).thenReturn(Optional.of(dept));
        when(courseRepository.findAllById(request.getCourseIds())).thenReturn(List.of(c1, c2));
        when(studentMapper.toEntity(eq(request), eq(dept), any())).thenReturn(entity);
        when(studentRepository.save(entity)).thenReturn(saved);
        when(studentMapper.toResponse(saved)).thenReturn(new StudentResponse(1L, "Ann", "ann@example.com", "1 Main St",
                new DepartmentResponse(10L, "CS"),
                List.of(new CourseResponse(100L, "Math"), new CourseResponse(101L, "Physics"))));

        StudentResponse result = studentService.createStudent(request);

        assertEquals(1L, result.getId());
        assertEquals("Ann", result.getName());
        assertEquals("CS", result.getDepartment().getName());
        assertEquals(2, result.getCourses().size());
        verify(studentRepository).save(entity);
    }

    @Test
    void createStudent_throwsWhenDepartmentMissing() {
        StudentRequest request = new StudentRequest("Ann", "ann@example.com", "1 Main St", 99L, List.of(100L));
        when(departmentRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> studentService.createStudent(request));
        verify(studentRepository, never()).save(any());
    }

    @Test
    void getStudentById_throwsWhenStudentNotFound() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> studentService.getStudentById(99L));
    }

    @Test
    void deleteStudent_throwsAndDoesNotDeleteWhenStudentNotFound() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> studentService.deleteStudent(99L));
        verify(studentRepository, never()).delete(any(Student.class));
    }
}
