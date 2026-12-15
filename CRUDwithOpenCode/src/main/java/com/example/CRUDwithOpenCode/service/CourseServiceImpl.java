package com.example.CRUDwithOpenCode.service;

import com.example.CRUDwithOpenCode.dto.CourseRequest;
import com.example.CRUDwithOpenCode.dto.CourseResponse;
import com.example.CRUDwithOpenCode.entity.Course;
import com.example.CRUDwithOpenCode.exception.ResourceNotFoundException;
import com.example.CRUDwithOpenCode.mapper.StudentMapper;
import com.example.CRUDwithOpenCode.repository.CourseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;
    private final StudentMapper mapper;

    public CourseServiceImpl(CourseRepository courseRepository, StudentMapper mapper) {
        this.courseRepository = courseRepository;
        this.mapper = mapper;
    }

    @Override
    public CourseResponse create(CourseRequest request) {
        String name = request.getName().trim();
        courseRepository.findByNameIgnoreCase(name).ifPresent(c -> {
            throw new IllegalArgumentException("Course already exists: " + c.getName());
        });
        Course saved = courseRepository.save(new Course(name));
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CourseResponse> getAll() {
        return courseRepository.findAll().stream()
                .map(mapper::toResponse)
                .sorted((a, b) -> a.getName().compareToIgnoreCase(b.getName()))
                .toList();
    }

    @Override
    public void delete(Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
        courseRepository.delete(course);
    }
}
