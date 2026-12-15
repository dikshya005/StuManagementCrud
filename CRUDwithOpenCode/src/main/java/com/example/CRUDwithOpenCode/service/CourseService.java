package com.example.CRUDwithOpenCode.service;

import com.example.CRUDwithOpenCode.dto.CourseRequest;
import com.example.CRUDwithOpenCode.dto.CourseResponse;
import java.util.List;

public interface CourseService {
    CourseResponse create(CourseRequest request);
    List<CourseResponse> getAll();
    void delete(Long id);
}
