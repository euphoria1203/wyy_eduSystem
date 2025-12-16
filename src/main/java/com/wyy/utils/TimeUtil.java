package com.wyy.utils;

import org.springframework.util.StringUtils;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

public class TimeUtil {

    /**
     * 检查两个时间段是否有冲突
     * 时间格式示例：1-1,3-2 (周一第1节，周三第2节)
     * @param time1 时间段1
     * @param time2 时间段2
     * @return true表示有冲突，false表示无冲突
     */
    public static boolean hasConflict(String time1, String time2) {
        if (!StringUtils.hasText(time1) || !StringUtils.hasText(time2)) {
            return false;
        }

        Set<String> set1 = new HashSet<>(Arrays.asList(time1.split(",")));
        String[] parts2 = time2.split(",");

        for (String part : parts2) {
            if (set1.contains(part)) {
                return true;
            }
        }
        return false;
    }
}
