package com.wyy.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.wyy.dto.LoginRequest;
import com.wyy.dto.LoginResponse;
import com.wyy.dto.RegisterRequest;
import com.wyy.entity.User;

public interface UserService extends IService<User> {
    /**
     * 用户登录
     */
    LoginResponse login(LoginRequest loginRequest);

    /**
     * 用户注册
     */
    void register(RegisterRequest registerRequest);
}

