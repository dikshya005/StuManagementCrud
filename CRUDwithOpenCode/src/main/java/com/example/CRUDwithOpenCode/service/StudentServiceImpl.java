package com.example.CRUDwithOpenCode.service;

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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@Transactional
public class StudentServiceImpl implements StudentService {

    private final StudentRepository studentRepository;
    private final DepartmentRepository departmentRepository;
    private final CourseRepository courseRepository;
    private final StudentMapper studentMapper;

    public StudentServiceImpl(StudentRepository studentRepository,
                              DepartmentRepository departmentRepository,
                              CourseRepository courseRepository,
                              StudentMapper studentMapper) {
        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
        this.courseRepository = courseRepository;
        this.studentMapper = studentMapper;
    }

    @Override
    public StudentResponse createStudent(StudentRequest request) {
        Department department = resolveDepartment(request.getDepartmentId());
        Set<Course> courses = resolveCourses(request.getCourseIds());
        Student student = studentMapper.toEntity(request, department, courses);
        Student saved = studentRepository.save(student);
        return studentMapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentResponse> getAllStudents() {
        return studentRepository.findAll().stream()
                .map(studentMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public StudentResponse getStudentById(Long id) {
        return studentMapper.toResponse(findStudentOrThrow(id));
    }

    @Override
    public StudentResponse updateStudent(Long id, StudentRequest request) {
        Student student = findStudentOrThrow(id);
        Department department = resolveDepartment(request.getDepartmentId());
        Set<Course> courses = resolveCourses(request.getCourseIds());
        studentMapper.updateEntity(request, student, department, courses);
        Student saved = studentRepository.save(student);
        return studentMapper.toResponse(saved);
    }

    @Override
    public void deleteStudent(Long id) {
        Student student = findStudentOrThrow(id);
        studentRepository.delete(student);
    }

    private Student findStudentOrThrow(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
    }

    private Department resolveDepartment(Long departmentId) {
        return departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + departmentId));
    }

    private Set<Course> resolveCourses(List<Long> courseIds) {
        List<Course> found = courseRepository.findAllById(courseIds);
        if (found.size() != new HashSet<>(courseIds).size()) {
            Set<Long> foundIds = new HashSet<>();
            for (Course c : found) foundIds.add(c.getId());
            Set<Long> missing = new HashSet<>(courseIds);
            missing.removeAll(foundIds);
            throw new ResourceNotFoundException("Course(s) not found with id(s): " + missing);
        }
        return new HashSet<>(found);
    }
}
