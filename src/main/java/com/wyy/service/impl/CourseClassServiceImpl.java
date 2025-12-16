package com.wyy.service.impl;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.wyy.entity.CourseClass;
import com.wyy.mapper.CourseClassMapper;
import com.wyy.service.CourseClassService;
import org.springframework.stereotype.Service;

@Service
public class CourseClassServiceImpl extends ServiceImpl<CourseClassMapper, CourseClass> implements CourseClassService {
    @Override
    public Page<CourseClass> pageWithNames(IPage<CourseClass> page, Wrapper<CourseClass> queryWrapper) {
        return baseMapper.selectPageWithNames(page, queryWrapper);
    }
}

