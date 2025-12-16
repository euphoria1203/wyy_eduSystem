package com.wyy.service.impl;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.wyy.entity.StudentInfo;
import com.wyy.mapper.StudentInfoMapper;
import com.wyy.service.StudentInfoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentInfoServiceImpl extends ServiceImpl<StudentInfoMapper, StudentInfo> implements StudentInfoService {

    @Autowired
    private com.wyy.service.UserService userService;

    @Override
    public Page<StudentInfo> pageWithUser(IPage<StudentInfo> page, Wrapper<StudentInfo> queryWrapper) {
        return baseMapper.selectPageWithUser(page, queryWrapper);
    }

    @Override
    @Transactional
    public boolean saveWithUser(StudentInfo studentInfo) {
        com.wyy.entity.User user = new com.wyy.entity.User();
        user.setUsername(studentInfo.getUsername());
        user.setPasswordHash(com.wyy.utils.PasswordUtil.encode(studentInfo.getPassword()));
        user.setRole("student");
        user.setCreateTime(java.time.LocalDateTime.now());
        user.setUpdateTime(java.time.LocalDateTime.now());
        userService.save(user);

        studentInfo.setUserId(user.getUserId());
        return this.save(studentInfo);
    }
}

