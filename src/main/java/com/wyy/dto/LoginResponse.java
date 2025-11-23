package com.wyy.dto;

import lombok.Data;
import java.io.Serializable;

/**
 * 登录响应DTO
 */
@Data
public class LoginResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    private String token;

    private String userId;

    private String username;

    private String role;
}

