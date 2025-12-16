<template>
  <div class="schedule-table">
    <el-table 
      :data="tableData" 
      border 
      style="width: 100%" 
      :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
      :cell-style="{ padding: '4px' }"
    >
      <el-table-column prop="period" label="节次 / 时间" width="140" align="center" fixed>
        <template #default="scope">
          <div class="period-cell">
            <div class="period-name">{{ scope.row.name }}</div>
            <div class="period-time">{{ scope.row.time }}</div>
          </div>
        </template>
      </el-table-column>
      <el-table-column v-for="day in days" :key="day.value" :label="day.label" align="center" min-width="120">
        <template #default="scope">
          <div class="course-cell-wrapper">
            <div v-if="scope.row[day.value] && scope.row[day.value].length > 0" class="course-cell">
              <div 
                v-for="(course, index) in scope.row[day.value]" 
                :key="index" 
                class="course-item" 
                :style="{ 
                  backgroundColor: course.color, 
                  boxShadow: `0 2px 4px ${course.color}40` 
                }"
              >
                <div class="course-name">{{ course.courseName }}</div>
                <div class="course-info" v-if="course.teacherName">
                  <el-icon><User /></el-icon> {{ course.teacherName }}
                </div>
                <div class="course-info" v-if="course.location">
                  <el-icon><Location /></el-icon> {{ course.location }}
                </div>
                <div class="course-info" v-if="course.weeks">
                  <el-icon><Calendar /></el-icon> {{ course.weeks }}
                </div>
              </div>
            </div>
            <div v-else class="empty-cell"></div>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
export default {
  name: 'ScheduleTable',
  props: {
    courses: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      days: [
        { label: '周一', value: '1' },
        { label: '周二', value: '2' },
        { label: '周三', value: '3' },
        { label: '周四', value: '4' },
        { label: '周五', value: '5' },
        { label: '周六', value: '6' },
        { label: '周日', value: '7' }
      ],
      periods: [
        { id: '1', name: '第一大节', time: '08:00 - 09:40' },
        { id: '2', name: '第二大节', time: '10:00 - 11:40' },
        { id: '3', name: '第三大节', time: '14:00 - 15:40' },
        { id: '4', name: '第四大节', time: '16:00 - 17:40' },
        { id: '5', name: '第五大节', time: '19:00 - 20:40' }
      ],
      // Morandi-like colors for better visual appeal
      colors: [
        '#7aa1d2', // Blue
        '#8cc7b5', // Green
        '#d1a0a0', // Red/Pink
        '#b0a4e3', // Purple
        '#e3b4b8', // Pink
        '#90d7ec', // Light Blue
        '#f0c2a0', // Orange
        '#a0e0e4', // Cyan
        '#b8b8b8'  // Grey
      ]
    };
  },
  computed: {
    tableData() {
      // Initialize rows
      const rows = this.periods.map(p => ({
        period: p.id,
        name: p.name,
        time: p.time,
        '1': [], '2': [], '3': [], '4': [], '5': [], '6': [], '7': []
      }));

      // Fill courses
      this.courses.forEach((course, index) => {
        if (!course.scheduleTime) return;
        
        const color = this.colors[index % this.colors.length];
        const slots = course.scheduleTime.split(','); // e.g. "1-1,3-2"
        
        slots.forEach(slot => {
          const [day, period] = slot.split('-');
          if (day && period) {
            const rowIndex = this.periods.findIndex(p => p.id === period);
            if (rowIndex !== -1) {
              rows[rowIndex][day].push({
                ...course,
                color
              });
            }
          }
        });
      });

      return rows;
    }
  },
  methods: {
    cellStyle({ row, column, rowIndex, columnIndex }) {
      // Optional: Add custom styles
    }
  }
};
</script>

<style scoped>
.schedule-table {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.period-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 10px 0;
}

.period-name {
  font-weight: bold;
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
}

.period-time {
  font-size: 12px;
  color: #909399;
  background: #f4f4f5;
  padding: 2px 6px;
  border-radius: 10px;
}

.course-cell-wrapper {
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.course-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.course-item {
  padding: 8px;
  border-radius: 6px;
  color: #fff;
  font-size: 12px;
  line-height: 1.5;
  text-align: left;
  transition: all 0.3s;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.course-item:hover {
  transform: translateY(-2px);
  filter: brightness(1.05);
  z-index: 1;
}

.course-name {
  font-weight: bold;
  font-size: 13px;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.course-info {
  display: flex;
  align-items: center;
  gap: 4px;
  opacity: 0.9;
  font-size: 11px;
}

.empty-cell {
  height: 100%;
  width: 100%;
}

/* Custom scrollbar for table */
:deep(.el-table__body-wrapper::-webkit-scrollbar) {
  width: 6px;
  height: 6px;
}

:deep(.el-table__body-wrapper::-webkit-scrollbar-thumb) {
  background-color: #dcdfe6;
  border-radius: 3px;
}

:deep(.el-table__body-wrapper::-webkit-scrollbar-track) {
  background-color: #f5f7fa;
}
</style>
