package com.wyy.service.impl;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.wyy.entity.TeacherInfo;
import com.wyy.mapper.TeacherInfoMapper;
import com.wyy.service.TeacherInfoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TeacherInfoServiceImpl extends ServiceImpl<TeacherInfoMapper, TeacherInfo> implements TeacherInfoService {

    @Autowired
    private com.wyy.service.UserService userService;

    @Override
    public Page<TeacherInfo> pageWithUser(IPage<TeacherInfo> page, Wrapper<TeacherInfo> queryWrapper) {
        return baseMapper.selectPageWithUser(page, queryWrapper);
    }

    @Override
    @Transactional
    public boolean saveWithUser(TeacherInfo teacherInfo) {
        com.wyy.entity.User user = new com.wyy.entity.User();
        user.setUsername(teacherInfo.getUsername());
        user.setPasswordHash(com.wyy.utils.PasswordUtil.encode(teacherInfo.getPassword()));
        user.setRole("teacher");
        user.setCreateTime(java.time.LocalDateTime.now());
        user.setUpdateTime(java.time.LocalDateTime.now());
        userService.save(user);

        teacherInfo.setUserId(user.getUserId());
        return this.save(teacherInfo);
    }
}

