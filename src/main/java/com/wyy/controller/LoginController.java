package com.wyy.controller;

import com.wyy.common.R;
import com.wyy.dto.LoginRequest;
import com.wyy.dto.LoginResponse;
import com.wyy.dto.RegisterRequest;
import com.wyy.service.UserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 登录控制器
 */
@Slf4j
@RestController
@RequestMapping("/auth")
public class LoginController {

    @Autowired
    private UserService userService;

    /**
     * 用户登录
     */
    @PostMapping("/login")
    public R<LoginResponse> login(@RequestBody LoginRequest loginRequest, javax.servlet.http.HttpServletResponse response) {
        log.info("用户登录：{}", loginRequest.getUsername());
        try {
            LoginResponse loginResponse = userService.login(loginRequest);
            // 将token存储到Cookie中，方便HTML页面请求时使用
            javax.servlet.http.Cookie cookie = new javax.servlet.http.Cookie("token", loginResponse.getToken());
            cookie.setPath("/");
            cookie.setMaxAge(12 * 60 * 60); // 12小时
            response.addCookie(cookie);
            return R.success(loginResponse);
        } catch (Exception e) {
            log.error("登录失败：{}", e.getMessage());
            return R.error(e.getMessage());
        }
    }

    /**
     * 用户注册
     */
    @PostMapping("/register")
    public R<String> register(@RequestBody RegisterRequest registerRequest) {
        log.info("用户注册：{}", registerRequest.getUsername());
        try {
            userService.register(registerRequest);
            return R.success("注册成功");
        } catch (Exception e) {
            log.error("注册失败：{}", e.getMessage());
            return R.error(e.getMessage());
        }
    }
}

