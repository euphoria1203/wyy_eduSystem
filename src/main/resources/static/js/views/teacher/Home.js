export default {
    template: `
    <div class="content-card">
        <h2>欢迎使用教务管理系统</h2>
        <p>当前角色：教师</p>
        <el-descriptions title="工作提醒" :column="1" border>
            <el-descriptions-item label="成绩录入">请在1月15日前完成本学期成绩录入工作。</el-descriptions-item>
            <el-descriptions-item label="教学评价">近期将开展学生评教活动，请关注相关通知。</el-descriptions-item>
        </el-descriptions>
    </div>
    `
};
