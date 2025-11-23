package com.wyy.filter;

import com.alibaba.fastjson.JSON;
import com.wyy.common.R;
import com.wyy.utils.JwtUtil;
import io.jsonwebtoken.Claims;
import lombok.extern.slf4j.Slf4j;
import org.springframework.util.AntPathMatcher;

import javax.servlet.*;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

/**
 * 登录检查过滤器
 */
@Slf4j
public class LoginCheckFilter implements Filter {

    // 路径匹配器，支持通配符
    public static final AntPathMatcher PATH_MATCHER = new AntPathMatcher();

    @Override
    public void doFilter(ServletRequest servletRequest, ServletResponse servletResponse, FilterChain filterChain) throws IOException, ServletException {
        HttpServletRequest request = (HttpServletRequest) servletRequest;
        HttpServletResponse response = (HttpServletResponse) servletResponse;

        // 1. 获取本次请求的URI
        String requestURI = request.getRequestURI();

        log.info("拦截到请求：{}", requestURI);

        // 2. 定义不需要处理的请求路径（白名单）
        String[] urls = new String[]{
                "/auth/login",          // 登录接口
                "/auth/register",        // 注册接口
                "/login.html",          // 登录页面
                "/login.html/**",       // 登录页面及子路径
                "/register.html",       // 注册页面
                "/index.html",          // 主页面
                "/test.html",           // 测试页面
                "/*.html",              // 所有HTML页面（前端JS会检查登录状态）
                "/css/**",              // CSS文件
                "/js/**",               // JS文件
                "/*.css",               // CSS文件
                "/*.js",                // JS文件
                "/*.png",               // 图片
                "/*.jpg",
                "/*.jpeg",
                "/*.gif",
                "/*.ico",
                "/doc.html",            // Swagger文档
                "/webjars/**",          // Swagger资源
                "/swagger-resources",   // Swagger资源
                "/v2/api-docs",         // Swagger文档
                "/favicon.ico"          // 图标
        };

        // 3. 判断本次请求是否需要处理
        boolean check = check(urls, requestURI);

        // 4. 如果不需要处理，则直接放行
        if (check) {
            log.info("本次请求{}不需要处理", requestURI);
            filterChain.doFilter(request, response);
            return;
        }

        // 5. 获取token（优先从请求头获取，如果没有则从Cookie获取）
        String token = request.getHeader("token");
        
        // 如果请求头中没有token，尝试从Cookie中获取
        if (token == null || token.isEmpty()) {
            javax.servlet.http.Cookie[] cookies = request.getCookies();
            if (cookies != null) {
                for (javax.servlet.http.Cookie cookie : cookies) {
                    if ("token".equals(cookie.getName())) {
                        token = cookie.getValue();
                        break;
                    }
                }
            }
        }

        // 6. 判断token是否存在
        if (token == null || token.isEmpty()) {
            log.info("用户未登录，请求URI：{}", requestURI);
            
            // 判断是否为HTML页面请求
            if (requestURI.endsWith(".html")) {
                // HTML页面请求，重定向到登录页
                response.sendRedirect("/login.html");
            } else {
                // API请求，返回JSON
                response.setContentType("application/json;charset=UTF-8");
                response.getWriter().write(JSON.toJSONString(R.error("NOTLOGIN")));
            }
            return;
        }

        // 7. 验证token是否有效
        try {
            Claims claims = JwtUtil.parseJwt(token);
            // 将用户信息存储到request中，方便后续使用
            request.setAttribute("userId", claims.get("userId"));
            request.setAttribute("username", claims.get("username"));
            request.setAttribute("role", claims.get("role"));
        } catch (Exception e) {
            log.info("token解析失败：{}", e.getMessage());
            
            // token无效，清除Cookie
            javax.servlet.http.Cookie cookie = new javax.servlet.http.Cookie("token", "");
            cookie.setPath("/");
            cookie.setMaxAge(0);
            response.addCookie(cookie);
            
            // 判断是否为HTML页面请求
            if (requestURI.endsWith(".html")) {
                // HTML页面请求，重定向到登录页
                response.sendRedirect("/login.html");
            } else {
                // API请求，返回JSON
                response.setContentType("application/json;charset=UTF-8");
                response.getWriter().write(JSON.toJSONString(R.error("NOTLOGIN")));
            }
            return;
        }

        // 8. 放行
        log.info("用户已登录，用户id为：{}", request.getAttribute("userId"));
        filterChain.doFilter(request, response);
    }

    /**
     * 路径匹配，检查本次请求是否需要放行
     */
    public boolean check(String[] urls, String requestURI) {
        for (String url : urls) {
            boolean match = PATH_MATCHER.match(url, requestURI);
            if (match) {
                return true;
            }
        }
        return false;
    }
}

