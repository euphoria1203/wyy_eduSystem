import { ElMessage } from 'element-plus';
import { getLogSyncPage, deleteLogSync, retryLogSync, getAutoSyncConfig, updateAutoSyncConfig } from '../../api.js';

export default {
    template: `
    <div class="content-card">
        <div style="margin-bottom: 16px; padding: 12px; border: 1px solid #ebeef5; border-radius: 6px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
            <div style="font-weight: 600; color: #303133;">自动重试配置</div>
            <el-switch v-model="autoSync.enabled" active-text="启用" inactive-text="停用"></el-switch>
            <div style="display: flex; align-items: center; gap: 6px;">
                <span style="color: #606266;">间隔(分钟)</span>
                <el-input-number v-model="autoSync.intervalMinutes" :min="1" :max="1440" size="small"></el-input-number>
            </div>
            <div style="display: flex; align-items: center; gap: 6px;">
                <span style="color: #606266;">批次大小</span>
                <el-input-number v-model="autoSync.batchSize" :min="1" :max="200" size="small"></el-input-number>
            </div>
            <el-button type="primary" size="small" :loading="savingConfig" @click="saveConfig">保存</el-button>
        </div>

        <div style="margin-bottom: 16px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
            <el-input v-model="searchTable" placeholder="表名" style="width: 160px;"></el-input>
            <el-input v-model="searchAction" placeholder="动作 (INSERT/UPDATE/DELETE)" style="width: 220px;"></el-input>
            <div style="display: flex; align-items: center; gap: 6px;">
                <span style="color: #606266;">来源</span>
                <el-select v-model="searchSource" placeholder="来源库" clearable style="width: 140px;">
                    <el-option label="MySQL" value="mysql"></el-option>
                    <el-option label="SQLServer" value="sqlserver"></el-option>
                    <el-option label="PostgreSQL" value="postgresql"></el-option>
                </el-select>
            </div>
            <div style="display: flex; align-items: center; gap: 6px;">
                <span style="color: #606266;">去向</span>
                <el-select v-model="searchTarget" placeholder="目标库" clearable style="width: 140px;">
                    <el-option label="MySQL" value="mysql"></el-option>
                    <el-option label="SQLServer" value="sqlserver"></el-option>
                    <el-option label="PostgreSQL" value="postgresql"></el-option>
                </el-select>
            </div>
            <el-select v-model="searchStatus" placeholder="同步状态" clearable style="width: 140px;">
                <el-option label="待同步" value="pending"></el-option>
                <el-option label="成功" value="success"></el-option>
                <el-option label="失败" value="failed"></el-option>
            </el-select>
            <el-switch v-model="conflictOnly" active-text="仅冲突" inactive-text="全部"></el-switch>
            <el-button type="primary" @click="loadData">查询</el-button>
        </div>

        <el-table :data="tableData" border style="width: 100%" v-loading="loading">
            <el-table-column prop="id" label="ID" width="80"></el-table-column>
            <el-table-column prop="tableName" label="表名" min-width="140"></el-table-column>
            <el-table-column prop="recordId" label="记录ID" min-width="140"></el-table-column>
            <el-table-column prop="action" label="动作" width="110"></el-table-column>
            <el-table-column prop="sourceDb" label="来源库" width="110"></el-table-column>
            <el-table-column prop="targetDb" label="目标库" width="110"></el-table-column>
            <el-table-column prop="syncStatus" label="同步状态" width="130">
                <template #default="scope">
                    <el-tag :type="statusType(scope.row.syncStatus)">{{ scope.row.syncStatus || '-' }}</el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="retryCount" label="重试次数" width="100"></el-table-column>
            <el-table-column prop="conflictFlag" label="冲突" width="90">
                <template #default="scope">
                    <el-tag v-if="scope.row.conflictFlag" type="warning">是</el-tag>
                    <span v-else>-</span>
                </template>
            </el-table-column>
            <el-table-column label="错误详情" min-width="220">
                <template #default="scope">
                    <el-popover placement="top" width="360" trigger="hover" v-if="scope.row.lastError">
                        <p style="white-space: pre-wrap; margin: 0;">{{ scope.row.lastError }}</p>
                        <template #reference>
                            <span style="display: inline-block; max-width: 220px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: #f56c6c;">
                                {{ scope.row.lastError }}
                            </span>
                        </template>
                    </el-popover>
                    <span v-else>-</span>
                </template>
            </el-table-column>
            <el-table-column prop="updateTime" label="更新时间" width="180"></el-table-column>
            <el-table-column label="操作" width="180">
                <template #default="scope">
                    <el-button v-if="scope.row.syncStatus === 'failed'" type="primary" size="small" plain :loading="retryingId === scope.row.id" @click="handleRetry(scope.row)">重试</el-button>
                    <el-popconfirm title="确定删除吗？" @confirm="handleDelete(scope.row)">
                        <template #reference>
                            <el-button type="danger" size="small">删除</el-button>
                        </template>
                    </el-popconfirm>
                </template>
            </el-table-column>
        </el-table>

        <div style="margin-top: 20px; text-align: right;">
            <el-pagination
                background
                layout="prev, pager, next"
                :total="total"
                :page-size="pageSize"
                @current-change="handlePageChange">
            </el-pagination>
            <div style="margin-top: 6px; font-size: 12px; color: #909399;">共 {{ total }} 条</div>
        </div>
    </div>
    `,
    data() {
        return {
            searchTable: '',
            searchAction: '',
            searchStatus: '',
            searchSource: '',
            searchTarget: '',
            conflictOnly: false,
            tableData: [],
            loading: false,
            page: 1,
            pageSize: 10,
            total: 0,
            retryingId: null,
            autoSync: {
                enabled: false,
                intervalMinutes: 5,
                batchSize: 20
            },
            savingConfig: false
        };
    },
    created() {
        this.loadConfig();
        this.loadData();
    },
    methods: {
        statusType(status) {
            if (status === 'success') return 'success';
            if (status === 'failed') return 'danger';
            if (status === 'pending') return 'info';
            return '';
        },
        async loadConfig() {
            try {
                const res = await getAutoSyncConfig();
                this.autoSync = res;
            } catch (e) {
                console.error(e);
            }
        },
        async saveConfig() {
            this.savingConfig = true;
            try {
                await updateAutoSyncConfig({
                    enabled: this.autoSync.enabled,
                    intervalMinutes: this.autoSync.intervalMinutes,
                    batchSize: this.autoSync.batchSize
                });
                ElMessage.success('配置已保存');
            } catch (e) {
                console.error(e);
            } finally {
                this.savingConfig = false;
            }
        },
        async loadData() {
            this.loading = true;
            try {
                const res = await getLogSyncPage({
                    page: this.page,
                    pageSize: this.pageSize,
                    tableName: this.searchTable,
                    action: this.searchAction,
                    syncStatus: this.searchStatus,
                    sourceDb: this.searchSource,
                    targetDb: this.searchTarget,
                    conflictFlag: this.conflictOnly ? true : null
                });
                this.tableData = res.records;
                this.total = res.total;
            } catch (e) {
                console.error(e);
            } finally {
                this.loading = false;
            }
        },
        handlePageChange(val) {
            this.page = val;
            this.loadData();
        },
        async handleRetry(row) {
            this.retryingId = row.id;
            try {
                await retryLogSync(row.id);
                ElMessage.success('已提交重试');
                this.loadData();
            } catch (e) {
                console.error(e);
            } finally {
                this.retryingId = null;
            }
        },
        async handleDelete(row) {
            try {
                await deleteLogSync(row.id);
                ElMessage.success('删除成功');
                this.loadData();
            } catch (e) {
                console.error(e);
            }
        }
    }
};
