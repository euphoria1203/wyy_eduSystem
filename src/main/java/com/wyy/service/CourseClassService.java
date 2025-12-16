package com.wyy.service;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.wyy.entity.CourseClass;

public interface CourseClassService extends IService<CourseClass> {
    Page<CourseClass> pageWithNames(IPage<CourseClass> page, Wrapper<CourseClass> queryWrapper);
}

