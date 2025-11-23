package com.wyy.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.entity.Department;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.annotation.Rollback;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * DepartmentService 测试类
 */
@SpringBootTest
@Transactional  // 测试后自动回滚，不污染数据库
@Rollback(true) // 确保测试后回滚
public class DepartmentServiceTest {

    @Autowired
    private DepartmentService departmentService;

    /**
     * 测试新增学院
     */
    @Test
    public void testSave() {
        Department department = new Department();
        department.setName("测试学院" + System.currentTimeMillis());
        
        boolean result = departmentService.save(department);
        
        assertTrue(result, "新增学院应该成功");
        assertNotNull(department.getId(), "新增后应该有ID");
        System.out.println("新增学院成功，ID: " + department.getId() + ", 名称: " + department.getName());
    }

    /**
     * 测试根据ID查询
     */
    @Test
    public void testGetById() {
        // 先创建一个测试数据
        Department department = new Department();
        department.setName("查询测试学院");
        departmentService.save(department);
        Integer id = department.getId();
        
        // 根据ID查询
        Department result = departmentService.getById(id);
        
        assertNotNull(result, "查询结果不应该为空");
        assertEquals("查询测试学院", result.getName(), "学院名称应该匹配");
        System.out.println("根据ID查询成功: " + result);
    }

    /**
     * 测试更新学院
     */
    @Test
    public void testUpdateById() {
        // 先创建一个测试数据
        Department department = new Department();
        department.setName("原始名称");
        departmentService.save(department);
        Integer id = department.getId();
        
        // 更新数据
        department.setName("更新后的名称");
        boolean result = departmentService.updateById(department);
        
        assertTrue(result, "更新应该成功");
        
        // 验证更新结果
        Department updated = departmentService.getById(id);
        assertNotNull(updated, "更新后应该能查询到");
        assertEquals("更新后的名称", updated.getName(), "名称应该已更新");
        System.out.println("更新成功: " + updated);
    }

    /**
     * 测试删除学院
     */
    @Test
    public void testRemoveById() {
        // 先创建一个测试数据
        Department department = new Department();
        department.setName("待删除学院");
        departmentService.save(department);
        Integer id = department.getId();
        
        // 删除
        boolean result = departmentService.removeById(id);
        
        assertTrue(result, "删除应该成功");
        
        // 验证删除结果
        Department deleted = departmentService.getById(id);
        assertNull(deleted, "删除后应该查询不到");
        System.out.println("删除成功，ID: " + id);
    }

    /**
     * 测试查询所有学院
     */
    @Test
    public void testList() {
        
        // 查询所有
        List<Department> list = departmentService.list();
        
        assertNotNull(list, "列表不应该为空");
        assertTrue(list.size() >= 2, "至少应该包含刚创建的2个学院");
        System.out.println("查询所有学院成功，共 " + list.size() + " 条记录");
    }

    /**
     * 测试分页查询
     */
    @Test
    public void testPage() {
        // 先创建一些测试数据
        for (int i = 1; i <= 5; i++) {
            Department department = new Department();
            department.setName("分页测试学院" + i);
            departmentService.save(department);
        }
        
        // 分页查询
        Page<Department> page = new Page<>(1, 3); // 第1页，每页3条
        Page<Department> result = departmentService.page(page);
        
        assertNotNull(result, "分页结果不应该为空");
        assertTrue(result.getTotal() >= 5, "总记录数应该至少为5");
        assertTrue(result.getRecords().size() <= 3, "当前页记录数应该不超过3");
        System.out.println("分页查询成功:");
        System.out.println("  总记录数: " + result.getTotal());
        System.out.println("  当前页记录数: " + result.getRecords().size());
        System.out.println("  当前页码: " + result.getCurrent());
        System.out.println("  每页大小: " + result.getSize());
    }

    /**
     * 测试条件查询
     */
    @Test
    public void testListByCondition() {
        // 先创建测试数据
        Department dept1 = new Department();
        dept1.setName("计算机学院");
        departmentService.save(dept1);
        
        Department dept2 = new Department();
        dept2.setName("数学学院");
        departmentService.save(dept2);
        
        // 使用条件查询
        LambdaQueryWrapper<Department> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.like(Department::getName, "计算机");
        List<Department> list = departmentService.list(queryWrapper);
        
        assertNotNull(list, "查询结果不应该为空");
        assertTrue(list.size() >= 1, "应该至少查询到1条记录");
        assertTrue(list.stream().anyMatch(d -> d.getName().contains("计算机")), 
                   "查询结果应该包含'计算机'");
        System.out.println("条件查询成功，找到 " + list.size() + " 条记录");
        list.forEach(d -> System.out.println("  - " + d.getName()));
    }

    /**
     * 测试根据名称查询（模糊查询）
     */
    @Test
    public void testGetByName() {
        // 创建测试数据
        Department department = new Department();
        department.setName("软件工程学院");
        departmentService.save(department);
        
        // 模糊查询
        LambdaQueryWrapper<Department> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.like(Department::getName, "软件");
        List<Department> list = departmentService.list(queryWrapper);
        
        assertNotNull(list, "查询结果不应该为空");
        assertTrue(list.size() >= 1, "应该至少查询到1条记录");
        System.out.println("模糊查询成功，找到 " + list.size() +  " 条记录");
    }

    /**
     * 测试统计数量
     */
    @Test
    public void testCount() {
        // 先创建一些测试数据
        for (int i = 1; i <= 3; i++) {
            Department department = new Department();
            department.setName("统计测试学院" + i);
            departmentService.save(department);
        }
        
        // 统计总数
        long count = departmentService.count();
        
        assertTrue(count >= 3, "总数应该至少为3");
        System.out.println("统计数量成功，共 " + count + " 条记录");
    }

    /**
     * 测试批量保存
     */
    @Test
    public void testSaveBatch() {
        // 创建多个测试数据
        Department dept1 = new Department();
        dept1.setName("批量学院1");
        
        Department dept2 = new Department();
        dept2.setName("批量学院2");
        
        Department dept3 = new Department();
        dept3.setName("批量学院3");
        
        List<Department> departments = Arrays.asList(dept1, dept2, dept3);
        
        // 批量保存
        boolean result = departmentService.saveBatch(departments);
        
        assertTrue(result, "批量保存应该成功");
        assertNotNull(dept1.getId(), "第一个应该有ID");
        assertNotNull(dept2.getId(), "第二个应该有ID");
        assertNotNull(dept3.getId(), "第三个应该有ID");
        System.out.println("批量保存成功，共保存 " + departments.size() + " 条记录");
    }

    /**
     * 测试判断是否存在
     */
    @Test
    public void testExists() {
        // 创建测试数据
        Department department = new Department();
        department.setName("存在性测试学院");
        departmentService.save(department);
        Integer id = department.getId();
        
        // 判断是否存在
        LambdaQueryWrapper<Department> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(Department::getId, id);
        boolean exists = departmentService.count(queryWrapper) > 0;
        
        assertTrue(exists, "应该存在该记录");
        System.out.println("存在性检查成功，ID " + id + " 存在");
    }
}

