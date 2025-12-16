package com.wyy.mapper;

import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.core.toolkit.Constants;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.entity.Course;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface CourseMapper extends BaseMapper<Course> {

    @Select("SELECT c.course_id, c.course_name, c.credits, c.department_id, c.create_teacher, c.description, d.name as departmentName FROM courses c LEFT JOIN departments d ON c.department_id = d.id ${ew.customSqlSegment}")
    Page<Course> selectPageWithNames(IPage<Course> page, @Param(Constants.WRAPPER) Wrapper<Course> queryWrapper);
}

