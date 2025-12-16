package com.wyy.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.Constants;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.entity.TeacherInfo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface TeacherInfoMapper extends BaseMapper<TeacherInfo> {

    @Select("SELECT t.teacher_id, t.user_id, t.teacher_no, t.name, t.title, t.department_id, t.phone, t.email, u.username, d.name as department_name FROM teacher_info t LEFT JOIN users u ON t.user_id = u.user_id LEFT JOIN departments d ON t.department_id = d.id ${ew.customSqlSegment}")
    Page<TeacherInfo> selectPageWithUser(IPage<TeacherInfo> page, @Param(Constants.WRAPPER) Wrapper<TeacherInfo> queryWrapper);
}

