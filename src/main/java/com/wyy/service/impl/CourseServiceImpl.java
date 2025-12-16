package com.wyy.service.impl;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.wyy.entity.Course;
import com.wyy.mapper.CourseMapper;
import com.wyy.service.CourseService;
import org.springframework.stereotype.Service;

@Service
public class CourseServiceImpl extends ServiceImpl<CourseMapper, Course> implements CourseService {

    @Override
    public Page<Course> pageWithNames(IPage<Course> page, Wrapper<Course> queryWrapper) {
        return baseMapper.selectPageWithNames(page, queryWrapper);
    }
}

