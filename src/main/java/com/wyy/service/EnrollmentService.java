package com.wyy.service;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.wyy.entity.Enrollment;

public interface EnrollmentService extends IService<Enrollment> {
    Page<Enrollment> pageWithNames(IPage<Enrollment> page, Wrapper<Enrollment> queryWrapper);
}

