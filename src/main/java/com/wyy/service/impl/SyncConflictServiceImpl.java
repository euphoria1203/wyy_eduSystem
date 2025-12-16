package com.wyy.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.wyy.entity.SyncConflict;
import com.wyy.mapper.SyncConflictMapper;
import com.wyy.service.SyncConflictService;
import org.springframework.stereotype.Service;

@Service
public class SyncConflictServiceImpl extends ServiceImpl<SyncConflictMapper, SyncConflict> implements SyncConflictService {
}
