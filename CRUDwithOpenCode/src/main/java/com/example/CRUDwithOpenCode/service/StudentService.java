package com.example.CRUDwithOpenCode.service;

import com.example.CRUDwithOpenCode.dto.StudentRequest;
import com.example.CRUDwithOpenCode.dto.StudentResponse;

import java.util.List;

/**
 * OCP + LSP + ISP: This is the contract the controller depends on.
 * - OCP: a new implementation can be added without changing existing code.
 * - LSP: any implementation must honor this contract, so implementations
 *   are substitutable without breaking the controller.
 * - ISP: the interface is small and exposes only the operations the
 *   controller needs — nothing more.
 */
public interface StudentService {

    StudentResponse createStudent(StudentRequest request);

    List<StudentResponse> getAllStudents();

    StudentResponse getStudentById(Long id);

    StudentResponse updateStudent(Long id, StudentRequest request);

    void deleteStudent(Long id);
}
