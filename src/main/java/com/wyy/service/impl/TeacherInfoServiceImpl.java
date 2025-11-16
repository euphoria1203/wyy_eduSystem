package com.wyy.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.wyy.entity.TeacherInfo;
import com.wyy.mapper.TeacherInfoMapper;
import com.wyy.service.TeacherInfoService;
import org.springframework.stereotype.Service;

@Service
public class TeacherInfoServiceImpl extends ServiceImpl<TeacherInfoMapper, TeacherInfo> implements TeacherInfoService {
}

