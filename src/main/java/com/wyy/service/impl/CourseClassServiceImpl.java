package com.wyy.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.wyy.entity.CourseClass;
import com.wyy.mapper.CourseClassMapper;
import com.wyy.service.CourseClassService;
import org.springframework.stereotype.Service;

@Service
public class CourseClassServiceImpl extends ServiceImpl<CourseClassMapper, CourseClass> implements CourseClassService {
}

