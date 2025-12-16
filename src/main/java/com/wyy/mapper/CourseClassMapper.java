package com.wyy.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.Constants;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.entity.CourseClass;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface CourseClassMapper extends BaseMapper<CourseClass> {

    @Select("SELECT cc.class_id, cc.course_id, cc.teacher_id, cc.semester, cc.capacity, cc.status, cc.schedule_time, cc.location, c.course_name AS courseName, t.name AS teacherName, t.teacher_no AS teacherNo FROM course_class cc LEFT JOIN courses c ON cc.course_id = c.course_id LEFT JOIN teacher_info t ON cc.teacher_id = t.teacher_id ${ew.customSqlSegment}")
    Page<CourseClass> selectPageWithNames(IPage<CourseClass> page, @Param(Constants.WRAPPER) Wrapper<CourseClass> queryWrapper);
}

