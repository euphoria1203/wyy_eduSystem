package com.wyy.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.wyy.entity.LogSync;
import com.wyy.mapper.LogSyncMapper;
import com.wyy.service.LogSyncService;
import org.springframework.stereotype.Service;

@Service
public class LogSyncServiceImpl extends ServiceImpl<LogSyncMapper, LogSync> implements LogSyncService {
}

