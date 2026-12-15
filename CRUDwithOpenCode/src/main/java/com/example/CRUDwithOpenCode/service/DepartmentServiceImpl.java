package com.example.CRUDwithOpenCode.service;

import com.example.CRUDwithOpenCode.dto.DepartmentRequest;
import com.example.CRUDwithOpenCode.dto.DepartmentResponse;
import com.example.CRUDwithOpenCode.entity.Department;
import com.example.CRUDwithOpenCode.exception.ResourceNotFoundException;
import com.example.CRUDwithOpenCode.mapper.StudentMapper;
import com.example.CRUDwithOpenCode.repository.DepartmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final StudentMapper mapper;

    public DepartmentServiceImpl(DepartmentRepository departmentRepository, StudentMapper mapper) {
        this.departmentRepository = departmentRepository;
        this.mapper = mapper;
    }

    @Override
    public DepartmentResponse create(DepartmentRequest request) {
        String name = request.getName().trim();
        departmentRepository.findByNameIgnoreCase(name).ifPresent(d -> {
            throw new IllegalArgumentException("Department already exists: " + d.getName());
        });
        Department saved = departmentRepository.save(new Department(name));
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAll() {
        return departmentRepository.findAll().stream()
                .map(mapper::toResponse)
                .sorted((a, b) -> a.getName().compareToIgnoreCase(b.getName()))
                .toList();
    }

    @Override
    public void delete(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));
        departmentRepository.delete(dept);
    }
}
