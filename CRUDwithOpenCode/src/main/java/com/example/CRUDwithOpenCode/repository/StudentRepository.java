package com.example.CRUDwithOpenCode.repository;

import com.example.CRUDwithOpenCode.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * SRP: This repository is responsible for data access only.
 * JpaRepository already provides save/findAll/findById/deleteById, so no
 * business logic (such as "not found" checks) belongs here.
 */
public interface StudentRepository extends JpaRepository<Student, Long> {
}
