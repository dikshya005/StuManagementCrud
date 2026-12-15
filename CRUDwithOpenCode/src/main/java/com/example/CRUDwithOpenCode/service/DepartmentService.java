package com.example.CRUDwithOpenCode.service;

import com.example.CRUDwithOpenCode.dto.DepartmentRequest;
import com.example.CRUDwithOpenCode.dto.DepartmentResponse;
import java.util.List;

public interface DepartmentService {
    DepartmentResponse create(DepartmentRequest request);
    List<DepartmentResponse> getAll();
    void delete(Long id);
}
