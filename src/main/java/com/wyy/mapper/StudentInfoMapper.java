package com.wyy.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.Constants;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.entity.StudentInfo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface StudentInfoMapper extends BaseMapper<StudentInfo> {

    @Select("SELECT s.student_id, s.user_id, s.student_no, s.name, s.gender, s.department_id, s.enrollment_year, s.major, s.class_name, u.username, d.name as department_name FROM student_info s LEFT JOIN users u ON s.user_id = u.user_id LEFT JOIN departments d ON s.department_id = d.id ${ew.customSqlSegment}")
    Page<StudentInfo> selectPageWithUser(IPage<StudentInfo> page, @Param(Constants.WRAPPER) Wrapper<StudentInfo> queryWrapper);
}

