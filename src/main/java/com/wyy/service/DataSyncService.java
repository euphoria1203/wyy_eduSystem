package com.wyy.service;

import java.util.Map;

public interface DataSyncService {
	void syncToAllDatabases(String tableName, String operation, String primaryKey, Map<String, Object> data);
	boolean syncToDatabase(String targetDb, String tableName, String operation, String primaryKey, Map<String, Object> data);
	boolean retrySync(String logId);

	/** 设置自动重试失败任务的周期（分钟） */
	void setAutoRetryIntervalMinutes(long minutes);

	/** 获取当前自动重试周期（分钟） */
	long getAutoRetryIntervalMinutes();

	/** 立即重试当前所有失败的同步任务 */
	void retryFailedTasks();
}
