package com.wyy.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.wyy.entity.Enrollment;
import com.wyy.mapper.EnrollmentMapper;
import com.wyy.service.EnrollmentService;
import org.springframework.stereotype.Service;

@Service
public class EnrollmentServiceImpl extends ServiceImpl<EnrollmentMapper, Enrollment> implements EnrollmentService {
}

