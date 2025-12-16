export default {
    template: `
    <div class="content-card">
        <h2>欢迎使用教务管理系统</h2>
        <p>当前角色：学生</p>
        <el-descriptions title="系统公告" :column="1" border>
            <el-descriptions-item label="选课通知">本学期选课时间为9月1日-9月15日，请同学们按时选课。</el-descriptions-item>
            <el-descriptions-item label="成绩查询">上学期成绩已发布，请前往成绩查询页面查看。</el-descriptions-item>
        </el-descriptions>
    </div>
    `
};
