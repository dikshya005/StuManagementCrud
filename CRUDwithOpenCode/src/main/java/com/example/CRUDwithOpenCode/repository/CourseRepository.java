package com.example.CRUDwithOpenCode.repository;

import com.example.CRUDwithOpenCode.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CourseRepository extends JpaRepository<Course, Long> {
    Optional<Course> findByNameIgnoreCase(String name);
    boolean existsByNameIgnoreCase(String name);
}
