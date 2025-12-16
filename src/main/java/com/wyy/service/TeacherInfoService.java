package com.wyy.service;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.wyy.entity.TeacherInfo;

public interface TeacherInfoService extends IService<TeacherInfo> {
    Page<TeacherInfo> pageWithUser(IPage<TeacherInfo> page, Wrapper<TeacherInfo> queryWrapper);
    boolean saveWithUser(TeacherInfo teacherInfo);
}

