package com.wyy.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.wyy.dto.LoginRequest;
import com.wyy.dto.LoginResponse;
import com.wyy.dto.RegisterRequest;
import com.wyy.entity.User;
import com.wyy.mapper.UserMapper;
import com.wyy.service.UserService;
import com.wyy.utils.JwtUtil;
import com.wyy.utils.PasswordUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
public class UserServiceImpl extends ServiceImpl<UserMapper, User> implements UserService {

    @Override
    public LoginResponse login(LoginRequest loginRequest) {
        // 1. 根据用户名查询用户
        LambdaQueryWrapper<User> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(User::getUsername, loginRequest.getUsername());
        User user = this.getOne(queryWrapper);

        // 2. 判断用户是否存在
        if (user == null) {
            throw new RuntimeException("该用户不存在");
        }

        // 3. 验证密码
        if (!PasswordUtil.matches(loginRequest.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("用户名或密码错误");
        }

        // 4. 生成JWT令牌
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getUserId());
        claims.put("username", user.getUsername());
        claims.put("role", user.getRole());
        String token = JwtUtil.generateJwt(claims);

        // 5. 构建响应对象
        LoginResponse loginResponse = new LoginResponse();
        loginResponse.setToken(token);
        loginResponse.setUserId(user.getUserId());
        loginResponse.setUsername(user.getUsername());
        loginResponse.setRole(user.getRole());

        return loginResponse;
    }

    @Override
    public void register(RegisterRequest registerRequest) {
        // 1. 检查用户名是否已存在
        LambdaQueryWrapper<User> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(User::getUsername, registerRequest.getUsername());
        User existingUser = this.getOne(queryWrapper);
        
        if (existingUser != null) {
            throw new RuntimeException("用户名已存在");
        }

        // 2. 创建新用户
        User user = new User();
        user.setUsername(registerRequest.getUsername());
        // 加密密码
        user.setPasswordHash(PasswordUtil.encode(registerRequest.getPassword()));
        // 设置角色，默认为student
        user.setRole(registerRequest.getRole() != null ? registerRequest.getRole() : "student");
        user.setCreateTime(LocalDateTime.now());
        user.setUpdateTime(LocalDateTime.now());

        // 3. 保存用户
        this.save(user);
    }
}

