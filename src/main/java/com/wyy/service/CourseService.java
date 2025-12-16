package com.wyy.service;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.wyy.entity.Course;

public interface CourseService extends IService<Course> {
    Page<Course> pageWithNames(IPage<Course> page, Wrapper<Course> queryWrapper);
}

