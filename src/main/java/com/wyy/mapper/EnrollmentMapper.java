package com.wyy.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.Constants;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.entity.Enrollment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface EnrollmentMapper extends BaseMapper<Enrollment> {

    @Select("SELECT e.enrollment_id, e.student_id, s.student_no as studentNo, e.class_id, e.select_time, s.name as studentName, c.course_name as courseName, t.name as teacherName FROM enrollments e LEFT JOIN student_info s ON e.student_id = s.student_id LEFT JOIN course_class cc ON e.class_id = cc.class_id LEFT JOIN courses c ON cc.course_id = c.course_id LEFT JOIN teacher_info t ON cc.teacher_id = t.teacher_id ${ew.customSqlSegment}")
    Page<Enrollment> selectPageWithNames(IPage<Enrollment> page, @Param(Constants.WRAPPER) Wrapper<Enrollment> queryWrapper);
}

