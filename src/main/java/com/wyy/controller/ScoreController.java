package com.wyy.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.wyy.common.R;
import com.wyy.entity.Score;
import com.wyy.service.ScoreService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 成绩管理
 */
@Slf4j
@RestController
@RequestMapping("/score")
public class ScoreController {

    @Autowired
    private ScoreService scoreService;

    /**
     * 新增成绩
     */
    @PostMapping
    public R<String> save(@RequestBody Score score) {
        log.info("新增成绩：{}", score);
        scoreService.save(score);
        return R.success("新增成绩成功");
    }

    /**
     * 分页查询
     */
    @GetMapping("/page")
    public R<Page<Score>> page(int page, int pageSize, String enrollmentId) {
        log.info("page = {}, pageSize = {}, enrollmentId = {}", page, pageSize, enrollmentId);

        Page<Score> pageInfo = new Page<>(page, pageSize);

        LambdaQueryWrapper<Score> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(StringUtils.hasText(enrollmentId), Score::getEnrollmentId, enrollmentId);
        queryWrapper.orderByDesc(Score::getSubmitTime);

        scoreService.page(pageInfo, queryWrapper);

        return R.success(pageInfo);
    }

    /**
     * 根据id查询成绩
     */
    @GetMapping("/{id}")
    public R<Score> getById(@PathVariable String id) {
        log.info("根据id查询成绩：{}", id);
        Score score = scoreService.getById(id);
        return R.success(score);
    }

    /**
     * 修改成绩
     */
    @PutMapping
    public R<String> update(@RequestBody Score score) {
        log.info("修改成绩：{}", score);
        scoreService.updateById(score);
        return R.success("修改成绩成功");
    }

    /**
     * 删除成绩
     */
    @DeleteMapping("/{id}")
    public R<String> delete(@PathVariable String id) {
        log.info("删除成绩：{}", id);
        scoreService.removeById(id);
        return R.success("删除成绩成功");
    }

    /**
     * 查询所有成绩
     */
    @GetMapping("/list")
    public R<List<Score>> list() {
        List<Score> list = scoreService.list();
        return R.success(list);
    }
}

