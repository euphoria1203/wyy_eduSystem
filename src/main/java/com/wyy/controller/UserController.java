package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.User;
import com.wyy.service.UserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 用户管理
 */
@Slf4j
@RestController
@RequestMapping("/user")
public class UserController {

    @Autowired
    private UserService userService;

    /**
     * 新增用户
     */
    @PostMapping
    public R<String> save(@RequestBody User user) {
        log.info("新增用户：{}", user);
        userService.save(user);
        return R.success("新增用户成功");
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public R<Page<User>> page(int page, int pageSize, String username, String role) {
        log.info("page = {}, pageSize = {}, username = {}, role = {}", page, pageSize, username, role);

        Page<User> pageInfo = new Page<>(page, pageSize);

        LambdaQueryWrapper<User> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.like(StringUtils.hasText(username), User::getUsername, username);
        queryWrapper.eq(StringUtils.hasText(role), User::getRole, role);
        queryWrapper.orderByDesc(User::getCreateTime);

        userService.page(pageInfo, queryWrapper);

        return R.success(pageInfo);
    }

    /**
     * 根据id查询用户
     */
    @GetMapping("/{id}")
    public R<User> getById(@PathVariable String id) {
        log.info("根据id查询用户：{}", id);
        User user = userService.getById(id);
        return R.success(user);
    }

    /**
     * 修改用户
     */
    @PutMapping
    public R<String> update(@RequestBody User user) {
        log.info("修改用户：{}", user);
        userService.updateById(user);
        return R.success("修改用户成功");
    }

    /**
     * 删除用户
     */
    @DeleteMapping("/{id}")
    public R<String> delete(@PathVariable String id) {
        log.info("删除用户：{}", id);
        userService.removeById(id);
        return R.success("删除用户成功");
    }

    /**
     * 查询所有用户
     */
    @GetMapping("/list")
    public R<List<User>> list() {
        List<User> list = userService.list();
        return R.success(list);
    }
}

