package com.wyy.service;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.wyy.entity.StudentInfo;

public interface StudentInfoService extends IService<StudentInfo> {
    Page<StudentInfo> pageWithUser(IPage<StudentInfo> page, Wrapper<StudentInfo> queryWrapper);
    boolean saveWithUser(StudentInfo studentInfo);
}

