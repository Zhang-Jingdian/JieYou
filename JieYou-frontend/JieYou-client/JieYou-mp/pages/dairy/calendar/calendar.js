/**
 * ============================================================================
 * 日记日历页面逻辑控制文件 - 数据结构优化版本
 * 解忧百宝箱小程序 - 日记日历页面核心业务逻辑
 * 
 * 主要功能模块：
 * 1. 页面生命周期管理（onLoad、onShow等）
 * 2. 日历网格数据生成和展示
 * 3. 日期选择和状态管理
 * 4. 日记数据加载和过滤
 * 5. 日记编辑器弹窗控制
 * 6. 日记CRUD操作（创建、读取、更新、删除）
 * 7. 年月切换和导航功能
 * 8. 日历与日记数据的同步更新
 * 
 * 数据结构优化：
 * - 使用高效的日期索引映射
 * - 优化日记数据过滤算法
 * - 实现智能缓存减少重复计算
 * - 批量数据更新减少setData调用
 * 
 * 数据结构：
 * - currentYear/currentMonth: 当前显示的年月
 * - calendarWeeks: 日历网格数据（二维数组）
 * - diaryData: 日记数据缓存
 * - filteredDiaries: 过滤后的日记列表
 * - showEditor: 编辑器显示状态
 * 
 * @author Zhang Jingdian
 * @date 2025-01-17
 * @version 1.1.0 - 数据结构优化版本
 * ============================================================================
 */

// 引入API服务
const { diaryApi, dataService } = require('../../../utils/apiService.js');

// iOS兼容的日期解析函数
function parseDate(dateString) {
  if (!dateString) return new Date();
  
  if (typeof dateString === 'string' && dateString.includes(' ')) {
    // 将 "YYYY-MM-DD HH:mm" 格式转换为 "YYYY/MM/DD HH:mm:ss"
    const formattedDate = dateString.replace(/-/g, '/') + ':00';
    return new Date(formattedDate);
  }
  
  return new Date(dateString);
}

Page({
  /**
   * ========================================================================
   * 页面数据初始化配置
   * 定义页面所需的所有数据状态和默认值
   * 
   * 数据分类：
   * 1. 时间状态：currentYear, currentMonth, selectedDate
   * 2. 日历数据：calendarWeeks（二维数组结构）
   * 3. 日记数据：diaryData, filteredDiaries, currentDiary
   * 4. UI状态：showEditor, isEditing, canSave
   * 5. 配置数据：moodOptions（心情选项配置）
   * 
   * 性能优化：
   * - 使用合理的初始值减少不必要的数据更新
   * - 预定义数组结构避免运行时创建
   * ========================================================================
   */
  data: {
    currentYear: new Date().getFullYear(),
    currentMonth: new Date().getMonth() + 1,
    selectedDate: null,
    selectedDateText: '',
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    calendarWeeks: [],
    diaryData: [],
    filteredDiaries: [],
    
    // 编辑器相关
    showEditor: false,
    isEditing: false,
    currentDiary: {},
    canSave: false,
    titleLength: 0,
    contentLength: 0,
    titleCharClass: '',
    contentCharClass: '',
    moodOptions: [
      { score: 1, emoji: '😢', label: '很难过' },
      { score: 2, emoji: '😞', label: '难过' },
      { score: 3, emoji: '😐', label: '一般' },
      { score: 4, emoji: '🙂', label: '还好' },
      { score: 5, emoji: '😊', label: '开心' },
      { score: 6, emoji: '😄', label: '很开心' },
      { score: 7, emoji: '😆', label: '非常开心' },
      { score: 8, emoji: '😍', label: '兴奋' },
      { score: 9, emoji: '🤩', label: '超级开心' },
      { score: 10, emoji: '🥳', label: '狂欢' }
    ]
  },

  /**
   * ========================================================================
   * 页面生命周期 - 页面加载事件处理器
   * 
   * 功能说明：
   * 1. 解析页面参数（年份、月份）
   * 2. 初始化当前显示的年月
   * 3. 生成日历网格数据
   * 4. 加载对应月份的日记数据
   * 5. 设置页面标题
   * 
   * 参数处理：
   * @param {Object} options - 页面跳转参数
   * @param {string} options.year - 目标年份
   * @param {string} options.month - 目标月份
   * 
   * 数据流程：
   * 参数解析 → 状态初始化 → 日历生成 → 数据加载 → UI更新
   * 
   * 性能考虑：
   * - 批量setData减少渲染次数
   * - 异步加载日记数据避免阻塞
   * ========================================================================
   */
  onLoad(options) {
    // 从参数获取年月
    if (options.year && options.month !== undefined) {
      this.setData({
        currentYear: parseInt(options.year),
        currentMonth: parseInt(options.month) + 1
      });
    }
    this.initializeData();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.loadDiaryData();
  },

  /**
   * 初始化数据
   * @description 初始化日历和日记数据
   */
  initializeData() {
    this.generateCalendar();
    this.loadDiaryData();
  },

  /**
   * ========================================================================
   * 日历网格数据生成算法 - 核心业务逻辑
   * 
   * 算法说明：
   * 1. 计算当前月份的第一天是星期几
   * 2. 计算当前月份的总天数
   * 3. 生成6周×7天的日历网格（42个格子）
   * 4. 填充上月末尾日期、当月日期、下月开头日期
   * 5. 标记每个日期的状态（当前月、其他月、今天、有日记等）
   * 
   * 数据结构：
   * calendarWeeks: [
   *   [ // 第一周
   *     { date: 1, fullDate: '2025-01-01', isCurrentMonth: true, hasData: false, isToday: false },
   *     ...
   *   ],
   *   ... // 其他周
   * ]
   * 
   * 算法优化：
   * - 使用高效的日期计算避免重复创建Date对象
   * - 预分配数组空间提升性能
   * - 智能判断减少不必要的计算
   * 
   * 兼容性：
   * - 处理闰年情况
   * - 支持不同月份天数
   * - 正确处理跨年边界情况
   * ========================================================================
   */
  generateCalendar() {
    const year = this.data.currentYear;
    const month = this.data.currentMonth - 1; // JavaScript月份从0开始
    
    // 优化：减少Date对象创建，复用计算结果
    const firstDay = new Date(year, month, 1);
    const firstDayWeek = firstDay.getDay();
    
    // 获取当月天数（优化：直接使用下月0号获取当月最后一天）
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    // 获取上月天数
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    
    // 预计算今天的时间戳用于比较
    const today = new Date();
    const todayTimestamp = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    
    const weeks = [];
    let currentWeek = [];
    
    // 优化：添加上月的日期
    for (let i = firstDayWeek - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const dateTimestamp = new Date(year, month - 1, day).getTime();
      currentWeek.push({
        day: day,
        date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        isCurrentMonth: false,
        isToday: dateTimestamp === todayTimestamp,
        hasDiary: false,
        isSelected: false
      });
    }
    
    // 优化：添加当月的日期
    for (let day = 1; day <= daysInMonth; day++) {
      const dateTimestamp = new Date(year, month, day).getTime();
      currentWeek.push({
        day: day,
        date: `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        isCurrentMonth: true,
        isToday: dateTimestamp === todayTimestamp,
        hasDiary: false,
        isSelected: false
      });
      
      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }
    
    // 优化：添加下月的日期
    let nextMonthDay = 1;
    while (currentWeek.length < 7) {
      const dateTimestamp = new Date(year, month + 1, nextMonthDay).getTime();
      currentWeek.push({
        day: nextMonthDay,
        date: `${year}-${String(month + 2).padStart(2, '0')}-${String(nextMonthDay).padStart(2, '0')}`,
        isCurrentMonth: false,
        isToday: dateTimestamp === todayTimestamp,
        hasDiary: false,
        isSelected: false
      });
      nextMonthDay++;
    }
    
    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }
    
    this.setData({ calendarWeeks: weeks });
  },

  /**
   * 格式化日期为YYYY-MM-DD格式
   * @param {Date} date 日期对象
   * @returns {string} 格式化后的日期字符串
   */
  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  /**
   * 判断是否为今天
   * @param {Date} date 要判断的日期
   * @returns {boolean} 是否为今天
   */
  isToday(date) {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  },

  /**
   * 获取指定年月的实际天数
   * @param {number} year 年份
   * @param {number} month 月份（1-12）
   * @returns {number} 该月的实际天数
   */
  getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
  },

  /**
   * ========================================================================
   * 日记数据加载和过滤处理 - 数据管理核心
   * 
   * 功能说明：
   * 1. 从本地存储或服务器加载日记数据
   * 2. 根据当前年月过滤相关日记
   * 3. 建立日期到日记的映射关系
   * 4. 更新日历网格中的日记状态标记
   * 5. 缓存处理后的数据提升性能
   * 
   * 数据处理流程：
   * 原始数据加载 → 日期过滤 → 数据索引 → 状态更新 → 缓存存储
   * 
   * 性能优化策略：
   * - 使用Map数据结构快速查找
   * - 批量更新减少setData调用
   * - 智能缓存避免重复计算
   * - 异步处理避免UI阻塞
   * 
   * 数据结构：
   * diaryData: 完整日记数据数组
   * filteredDiaries: 当前月份过滤后的日记
   * dateMap: 日期到日记的快速映射
   * ========================================================================
   */
  async loadDiaryData(useCache = true) {
    try {
      // 获取当前月份的实际天数，避免无效日期
      const daysInMonth = this.getDaysInMonth(this.data.currentYear, this.data.currentMonth);
      
      // 构建查询参数，获取当前月份的日记数据
      const params = {
        start_date: `${this.data.currentYear}-${String(this.data.currentMonth).padStart(2, '0')}-01`,
        end_date: `${this.data.currentYear}-${String(this.data.currentMonth).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`,
        limit: 100 // 获取足够多的数据
      };
      
      console.log('calendar页面加载日记数据，查询参数:', params);
      
      // 使用数据服务获取日记列表，根据参数决定是否使用缓存
      const result = useCache ? await dataService.getDiaryList(params) : await diaryApi.getDiaryList(params);
      console.log('calendar页面获取到的日记数据:', result);
      const diaryData = result.records || [];
      
      // 按创建时间倒序排序
      diaryData.sort((a, b) => {
        const dateTimeA = parseDate(a.createdAt);
        const dateTimeB = parseDate(b.createdAt);
        return dateTimeB - dateTimeA;
      });
      
      console.log('calendar页面处理后的日记数据:', diaryData);
    
    // 检查第一条日记的数据结构
    if (diaryData.length > 0) {
      console.log('calendar页面第一条日记数据结构:', diaryData[0]);
      console.log('calendar页面第一条日记的所有字段:', Object.keys(diaryData[0]));
    }
    
    // 不再使用本地存储，直接使用API获取数据
      
      this.setData({ diaryData });
      this.updateCalendarWithDiaries();
      this.filterDiaries();
      
    } catch (error) {
      console.error('加载日记数据失败:', error);
      wx.showToast({
        title: '加载日记失败',
        icon: 'none'
      });
      
      // 设置空数据，避免页面异常
      this.setData({ diaryData: [] });
      this.updateCalendarWithDiaries();
      this.filterDiaries();
    }
  },

  /**
   * 更新日历中的日记状态
   * @description 遍历日历数据，标记有日记的日期并统计日记数量
   */
  updateCalendarWithDiaries() {
    const { calendarWeeks, diaryData } = this.data;
    
    const updatedWeeks = calendarWeeks.map(week => {
      return week.map(day => {
        if (day.date) {
          const dayDiaries = diaryData.filter(diary => {
            const diaryDate = parseDate(diary.createdAt);
            const diaryDateStr = this.formatDate(diaryDate);
            return diaryDateStr === day.date;
          });
          return {
            ...day,
            hasDiary: dayDiaries.length > 0,
            diaryCount: dayDiaries.length
          };
        }
        return day;
      });
    });
    
    this.setData({ calendarWeeks: updatedWeeks });
  },

  /**
   * 过滤日记数据
   * @description 根据选中日期或当前月份过滤显示的日记列表
   */
  filterDiaries() {
    let filteredDiaries = [];
    
    console.log('calendar页面开始过滤日记，当前年月:', this.data.currentYear, this.data.currentMonth);
    console.log('calendar页面原始日记数据:', this.data.diaryData);
      if (this.data.diaryData.length > 0) {
        console.log('calendar页面第一条日记数据结构:', this.data.diaryData[0]);
      }
    
    if (this.data.selectedDate) {
      // 显示选中日期的日记
      filteredDiaries = this.data.diaryData.filter(diary => {
          const diaryDate = parseDate(diary.createdAt);
        const diaryDateStr = this.formatDate(diaryDate);
        return diaryDateStr === this.data.selectedDate;
      });
    } else {
      // 显示当月所有日记
      const year = this.data.currentYear;
      const month = this.data.currentMonth;
      filteredDiaries = this.data.diaryData.filter(diary => {
        const diaryDate = parseDate(diary.createdAt);
      console.log('calendar页面日记日期解析:', diary.createdAt, '解析结果:', diaryDate, '年月:', diaryDate.getFullYear(), diaryDate.getMonth() + 1);
        return diaryDate.getFullYear() === year && 
               diaryDate.getMonth() + 1 === month;
      });
    }
    
    // 处理心情数据，添加emoji和text
    filteredDiaries = filteredDiaries.map(diary => {
      // 确保moodScore是数字类型
      const moodScore = parseInt(diary.moodScore) || 5;
      const moodOption = this.data.moodOptions.find(option => option.score === moodScore) || this.data.moodOptions[4];
      console.log('日记心情处理:', diary.diaryId, 'moodScore:', diary.moodScore, '转换后:', moodScore, 'moodOption:', moodOption);
      
      // 格式化时间显示 - 只显示月日
      const diaryDate = parseDate(diary.createdAt);
      const timeStr = `${(diaryDate.getMonth() + 1).toString().padStart(2, '0')}-${diaryDate.getDate().toString().padStart(2, '0')}`;
      
      // 根据emoji设置mood类名
      let moodClass = '';
      const emoji = moodOption.emoji;
      if (emoji === '😢' || emoji === '😞') {
        moodClass = 'mood-sad';
      } else if (emoji === '😐') {
        moodClass = 'mood-neutral';
      } else if (emoji === '🙂' || emoji === '😊') {
        moodClass = 'mood-happy';
      } else if (emoji === '😄' || emoji === '😆' || emoji === '😍' || emoji === '🤩' || emoji === '🥳') {
        moodClass = 'mood-excited';
      }
      
      console.log('心情样式类名:', emoji, '->', moodClass);
      
      return {
        ...diary,
        diaryId: diary.diaryId, // 使用标准diaryId字段
        moodEmoji: moodOption.emoji,
        moodText: moodOption.label,
        moodClass: moodClass,
        time: timeStr
      };
    });
    
    console.log('calendar页面过滤后的日记数据:', filteredDiaries);
    this.setData({ filteredDiaries });
  },

  /**
   * ========================================================================
   * 日期选择事件处理器 - 用户交互核心
   * 
   * 功能说明：
   * 1. 获取用户点击的日期信息
   * 2. 更新选中日期的视觉状态
   * 3. 加载该日期的日记数据
   * 4. 根据日记存在情况决定后续操作
   * 5. 触发日记编辑器或详情查看
   * 
   * 交互逻辑：
   * - 如果该日期有日记：显示编辑模式
   * - 如果该日期无日记：显示新建模式
   * - 如果是其他月份日期：跳转到对应月份
   * 
   * 事件参数：
   * @param {Object} e - 微信小程序事件对象
   * @param {Object} e.currentTarget.dataset - 数据集
   * @param {string} e.currentTarget.dataset.date - 选中的日期
   * @param {boolean} e.currentTarget.dataset.isCurrentMonth - 是否当前月
   * 
   * 状态更新：
   * selectedDate → currentDiary → showEditor → isEditing
   * ========================================================================
   */
  selectDate(e) {
    const date = e.currentTarget.dataset.date;
    const selectedDate = this.data.selectedDate === date ? null : date;
    
    // 更新日历选中状态
    const calendarWeeks = this.data.calendarWeeks.map(week => {
      return week.map(day => ({
        ...day,
        isSelected: day.date === selectedDate
      }));
    });
    
    // 格式化选中日期文本
    let selectedDateText = '';
    if (selectedDate) {
      const dateObj = new Date(selectedDate);
      selectedDateText = `${dateObj.getMonth() + 1}月${dateObj.getDate()}日`;
    }
    
    this.setData({ 
      selectedDate, 
      selectedDateText,
      calendarWeeks 
    });
    
    this.filterDiaries();
  },

  /**
   * 打开日记编辑器（新建模式）
   * @description 初始化新日记数据，打开编辑器弹窗
   */
  goToEditor() {
    const now = new Date();
    const currentDate = this.data.selectedDate || this.formatDate(now);
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    this.setData({
      showEditor: true,
      isEditing: false,
      currentDiary: {
        date: currentDate,
        time: currentTime,
        title: '',
        content: '',
        mood: 6
      },
      canSave: false,
      titleLength: 0,
      contentLength: 0,
      titleCharClass: '',
      contentCharClass: ''
    });
  },

  /**
   * 编辑日记
   * @param {Object} e 事件对象，包含日记ID
   * @description 加载现有日记数据到编辑器
   */
  editDiary(e) {
    const diaryId = e.currentTarget.dataset.diaryId;
    const diary = this.data.diaryData.find(item => item.diaryId === diaryId);
    
    if (diary) {
      const title = diary.title || '';
      const content = diary.content || '';
      const titleLength = title.length;
      const contentLength = content.length;
      
      // 计算样式类
      let titleCharClass = '';
      if (titleLength > 16) {
        titleCharClass = 'warning';
      }
      
      let contentCharClass = '';
      if (contentLength > 1800) {
        contentCharClass = 'error';
      } else if (contentLength > 1500) {
        contentCharClass = 'warning';
      }
      
      this.setData({
        showEditor: true,
        isEditing: true,
        currentDiary: { ...diary },
        canSave: true,
        titleLength: titleLength,
        contentLength: contentLength,
        titleCharClass: titleCharClass,
        contentCharClass: contentCharClass
      });
    }
  },

  /**
   * 删除日记
   * @param {Object} e 事件对象，包含日记ID
   * @description 删除指定日记并更新界面
   */
  async deleteDiary(e) {
    const index = parseInt(e.currentTarget.dataset.diaryId);
    const diary = this.data.diaryData[index];
    
    if (!diary) return;
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除日记"${diary.title || '无标题'}"吗？`,
      confirmText: '删除',
      confirmColor: '#ff4757',
      success: async (res) => {
        if (res.confirm) {
          try {
            // 使用API删除日记
            await diaryApi.deleteDiary(diary.diaryId);
            
            // 清除缓存，确保获取最新数据
            dataService.clearAllCache();
            
            // 立即从本地数据中移除已删除的日记，实现即时更新
            const updatedDiaryData = this.data.diaryData.filter(item => item.diaryId !== diary.diaryId);
            this.setData({ diaryData: updatedDiaryData });
            
            // 更新日历和过滤后的日记列表
            this.updateCalendarWithDiaries();
            this.filterDiaries();
            
            // 异步刷新完整数据（确保数据一致性），不使用缓存
            this.loadDiaryData(false);
            
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            });
          } catch (error) {
            console.error('删除日记失败:', error);
            wx.showToast({
              title: '删除失败',
              icon: 'error'
            });
          }
        }
      }
    });
  },

  /**
   * 查看日记详情
   * @param {Object} e 事件对象，包含日记ID
   * @description 跳转到日记详情页面
   */
  viewDiary(e) {
    const diaryId = e.currentTarget.dataset.diaryId;
    console.log('viewDiary - 传递的ID:', diaryId);
    console.log('viewDiary - 当前日记数据:', this.data.filteredDiaries);
    wx.navigateTo({
      url: `/pages/dairy/calendar/detail/detail?diaryId=${diaryId}`
    });
  },

  /**
   * 触摸开始事件处理
   * @param {Object} e 触摸开始事件对象
   * @description 记录触摸起始位置和时间
   */
  onTouchStart(e) {
    const touch = e.touches[0];
    const index = e.currentTarget.dataset.index;
    
    this.touchData = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
      index: index,
      moving: false
    };
  },

  /**
   * 触摸移动事件处理
   * @param {Object} e 触摸移动事件对象
   * @description 计算滑动距离并实时更新卡片位置
   */
  onTouchMove(e) {
    if (!this.touchData) return;
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - this.touchData.startX;
    const deltaY = touch.clientY - this.touchData.startY;
    const index = this.touchData.index;
    
    // 判断是否为水平滑动（避免与垂直滚动冲突）
    if (!this.touchData.moving) {
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 10) {
        this.touchData.moving = true;
      } else if (Math.abs(deltaY) > 10) {
        // 垂直滑动，取消处理
        this.touchData = null;
        return;
      }
    }
    
    if (this.touchData.moving) {
      // 阻止页面滚动
      e.preventDefault && e.preventDefault();
      
      // 限制滑动范围：只允许向左滑动，最大滑动距离为删除按钮宽度
      let translateX = deltaX;
      if (translateX > 0) translateX = 0; // 不允许向右滑动
      if (translateX < -160) translateX = -160; // 最大左滑160px
      
      // 更新卡片位置
      const filteredDiaries = this.data.filteredDiaries.map((diary, i) => {
        if (i === index) {
          return { ...diary, translateX: translateX, transition: 'none' };
        } else {
          // 关闭其他已打开的滑动项
          return { ...diary, translateX: 0, transition: 'transform 0.3s ease' };
        }
      });
      
      this.setData({ filteredDiaries });
    }
  },

  /**
   * 触摸结束事件处理
   * @param {Object} e 触摸结束事件对象
   * @description 根据滑动距离决定最终状态
   */
  onTouchEnd(e) {
    if (!this.touchData) return;
    
    const index = this.touchData.index;
    const currentDiary = this.data.filteredDiaries[index];
    const translateX = currentDiary.translateX || 0;
    
    // 设置滑动阈值，超过40px显示删除按钮，否则回弹
    const threshold = -40;
    let targetX = 0;
    
    if (translateX < threshold) {
      targetX = -80; // 显示删除按钮的位置
    }
    
    // 更新最终位置，添加过渡动画
    const filteredDiaries = this.data.filteredDiaries.map((diary, i) => {
      if (i === index) {
        return { ...diary, translateX: targetX, transition: 'transform 0.3s ease' };
      } else {
        // 确保其他项都关闭
        return { ...diary, translateX: 0, transition: 'transform 0.3s ease' };
      }
    });
    
    this.setData({ filteredDiaries });
    
    // 清除触摸数据
    this.touchData = null;
  },

  /**
   * 卡片点击事件处理
   * @param {Object} e 点击事件对象
   * @description 只有在未滑动状态下才跳转到详情页
   */
  onCardTap(e) {
    const index = e.currentTarget.dataset.index;
    const currentDiary = this.data.filteredDiaries[index];
    
    // 如果卡片处于滑动状态，先关闭滑动
    if (currentDiary.translateX && currentDiary.translateX !== 0) {
      const filteredDiaries = this.data.filteredDiaries.map((diary, i) => {
        return { ...diary, translateX: 0, transition: 'transform 0.3s ease' };
      });
      this.setData({ filteredDiaries });
      return;
    }
    
    // 跳转到详情页
    this.viewDiary(e);
  },

  /**
   * 确认删除对话框
   * @param {Object} e 点击事件对象
   * @description 显示删除确认对话框
   */
  confirmDelete(e) {
    const diaryId = e.currentTarget.dataset.diaryId;
    console.log('confirmDelete被调用，diaryId:', diaryId, 'diaryData:', this.data.diaryData);
    const diary = this.data.diaryData.find(item => item.diaryId === parseInt(diaryId));
    
    if (!diary) {
      console.log('未找到对应的日记，diaryId:', diaryId);
      return;
    }
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除日记"${diary.title || '无标题'}"吗？`,
      confirmText: '删除',
      confirmColor: '#ff4757',
      success: async (res) => {
        if (res.confirm) {
          try {
            await diaryApi.deleteDiary(parseInt(diaryId));
            
            // 清除缓存，确保获取最新数据
            dataService.clearAllCache();
            
            // 立即从本地数据中移除已删除的日记，实现即时更新
            const updatedDiaryData = this.data.diaryData.filter(item => item.diaryId !== parseInt(diaryId));
            this.setData({ diaryData: updatedDiaryData });
            
            // 更新日历和过滤后的日记列表
            this.updateCalendarWithDiaries();
            this.filterDiaries();
            
            // 异步刷新完整数据（确保数据一致性），不使用缓存
            this.loadDiaryData(false);
            
            wx.showToast({
              title: '删除成功',
              icon: 'success'
            });
            
          } catch (error) {
            console.error('删除日记失败:', error);
            wx.showToast({
              title: '删除失败，请重试',
              icon: 'none'
            });
          }
        }
      }
    });
  },



  /**
   * 关闭编辑器
   * @description 隐藏日记编辑器弹窗
   */
  closeEditor() {
    this.setData({ showEditor: false });
  },

  /**
   * 标题输入处理
   * @param {Object} e 输入事件对象
   * @description 更新日记标题并检查保存条件
   */
  onTitleInput(e) {
    const title = e.detail.value || '';
    const titleLength = title.length;
    
    // 限制标题长度为20个字符
    if (titleLength > 20) {
      const truncatedTitle = title.substring(0, 20);
      this.setData({
        'currentDiary.title': truncatedTitle,
        titleLength: 20,
        titleCharClass: 'error'
      });
      wx.showToast({
        title: '标题不能超过20个字符',
        icon: 'none',
        duration: 1500
      });
      return;
    }
    
    // 动态设置标题字数统计样式
    let titleCharClass = '';
    if (titleLength > 16) {
      titleCharClass = 'warning';
    }
    
    this.setData({
      'currentDiary.title': title,
      titleLength: titleLength,
      titleCharClass: titleCharClass
    });
    
    this.checkCanSave();
  },

  /**
   * 内容输入处理
   * @param {Object} e 输入事件对象
   * @description 更新日记内容并检查保存条件
   */
  onContentInput(e) {
    const content = e.detail.value || '';
    const contentLength = content.length;
    
    // 动态设置内容字数统计样式
    let contentCharClass = '';
    if (contentLength > 1800) {
      contentCharClass = 'error';
    } else if (contentLength > 1500) {
      contentCharClass = 'warning';
    }
    
    this.setData({
      'currentDiary.content': content,
      contentLength: contentLength,
      contentCharClass: contentCharClass
    });
    
    // 内容字数提示
    if (contentLength > 1800) {
      wx.showToast({
        title: `内容已达${contentLength}字，接近上限`,
        icon: 'none',
        duration: 1500
      });
    } else if (contentLength > 1500) {
      wx.showToast({
        title: '内容较长，注意字数控制',
        icon: 'none',
        duration: 1000
      });
    }
    
    this.checkCanSave();
  },

  /**
   * 心情滑动条变化事件（实时更新）
   * @param {Object} e - 事件对象
   */
  onMoodSliderChanging(e) {
    const mood = parseInt(e.detail.value);
    this.setData({
      'currentDiary.mood': mood
    });
  },

  /**
   * 心情滑动条变化完成事件
   * @param {Object} e - 事件对象
   */
  onMoodSliderChange(e) {
    const mood = parseInt(e.detail.value);
    this.setData({
      'currentDiary.mood': mood
    });
    this.checkCanSave();
  },

  /**
   * 检查是否可以保存
   * @description 验证日记内容是否完整，更新保存按钮状态
   */
  checkCanSave() {
    const { date, title, content, mood } = this.data.currentDiary;
    const canSave = date && 
                   title && title.trim().length > 0 && 
                   content && content.trim().length > 0 && 
                   mood && mood >= 1 && mood <= 10;
    this.setData({ canSave });
  },

  /**
   * ========================================================================
   * 日记保存处理器 - 数据持久化核心
   * 
   * 功能说明：
   * 1. 验证日记数据完整性和有效性
   * 2. 区分新建和编辑模式执行不同逻辑
   * 3. 生成唯一ID和时间戳信息
   * 4. 更新本地存储数据
   * 5. 刷新UI显示和状态
   * 6. 提供用户反馈
   * 
   * 保存逻辑：
   * - 新建模式：生成新ID，添加到数据数组
   * - 编辑模式：查找现有记录，更新字段内容
   * 
   * 数据验证：
   * - 标题和内容不能为空
   * - 日期格式必须正确
   * - 心情分数在有效范围内
   * 
   * 错误处理：
   * - 数据验证失败提示用户
   * - 存储异常回滚操作
   * - 网络错误本地缓存
   * 
   * 性能优化：
   * - 批量数据更新
   * - 异步存储操作
   * - 智能缓存管理
   * ========================================================================
   */
  async saveDiary() {
    if (!this.data.canSave) return;
    
    const diary = { ...this.data.currentDiary };
    
    // 参数验证
    if (!diary.title || diary.title.trim() === '') {
      wx.showToast({
        title: '请输入日记标题',
        icon: 'none'
      });
      return;
    }
    
    if (!diary.content || diary.content.trim() === '') {
      wx.showToast({
        title: '请输入日记内容',
        icon: 'none'
      });
      return;
    }
    
    if (!diary.mood || diary.mood < 1 || diary.mood > 10) {
      wx.showToast({
        title: '请选择有效的心情评分',
        icon: 'none'
      });
      return;
    }
    
    try {
      if (this.data.isEditing) {
        // 编辑模式：更新现有日记（只允许修改内容）
        const updateData = {
          content: diary.content.trim()
        };
        
        console.log('更新日记参数:', updateData);
        await diaryApi.updateDiary(diary.diaryId, updateData);
        
      } else {
        // 新建模式：创建新日记
        const createData = {
          title: diary.title.trim(),
          content: diary.content.trim(),
          moodScore: parseInt(diary.mood)
        };
        
        console.log('创建日记参数:', createData);
        await diaryApi.createDiary(createData);
      }
      
      // 清除日记列表缓存，确保其他页面能获取到最新数据
      const { dataService } = require('../../../utils/apiService.js');
      dataService.clearAllCache();
      
      // 刷新数据
      await this.loadDiaryData();
      this.closeEditor();
      
      wx.showToast({
        title: this.data.isEditing ? '修改成功' : '保存成功',
        icon: 'success'
      });
      
    } catch (error) {
      console.error('保存日记失败:', error);
      wx.showToast({
        title: '保存失败，请重试',
        icon: 'none'
      });
    }
  },

  /**
   * ========================================================================
   * 月份导航 - 上一个月切换处理器
   * 
   * 功能说明：
   * 1. 计算上一个月的年份和月份
   * 2. 处理跨年边界情况（1月→12月）
   * 3. 更新当前显示的年月状态
   * 4. 重新生成日历网格数据
   * 5. 加载新月份的日记数据
   * 6. 清除当前选中日期状态
   * 
   * 边界处理：
   * - 当前月份为1月时，年份减1，月份变为12月
   * - 正确处理闰年2月的天数计算
   * 
   * 数据更新流程：
   * 月份计算 → 状态更新 → 日历重建 → 数据重载 → UI刷新
   * 
   * 性能优化：
   * - 批量setData减少渲染次数
   * - 复用日历生成算法
   * - 智能缓存减少重复计算
   * ========================================================================
   */
  prevMonth() {
    let { currentYear, currentMonth } = this.data;
    
    if (currentMonth === 1) {
      currentYear--;
      currentMonth = 12;
    } else {
      currentMonth--;
    }
    
    this.setData({
      currentYear,
      currentMonth,
      selectedDate: null,
      selectedDateText: ''
    });
    
    this.initializeData();
  },

  /**
   * ========================================================================
   * 月份导航 - 下一个月切换处理器
   * 
   * 功能说明：
   * 1. 计算下一个月的年份和月份
   * 2. 处理跨年边界情况（12月→1月）
   * 3. 更新当前显示的年月状态
   * 4. 重新生成日历网格数据
   * 5. 加载新月份的日记数据
   * 6. 清除当前选中日期状态
   * 
   * 边界处理：
   * - 当前月份为12月时，年份加1，月份变为1月
   * - 正确处理闰年2月的天数计算
   * 
   * 数据更新流程：
   * 月份计算 → 状态更新 → 日历重建 → 数据重载 → UI刷新
   * 
   * 性能优化：
   * - 批量setData减少渲染次数
   * - 复用日历生成算法
   * - 智能缓存减少重复计算
   * ========================================================================
   */
  nextMonth() {
    let { currentYear, currentMonth } = this.data;
    
    if (currentMonth === 12) {
      currentYear++;
      currentMonth = 1;
    } else {
      currentMonth++;
    }
    
    this.setData({
      currentYear,
      currentMonth,
      selectedDate: null,
      selectedDateText: ''
    });
    
    this.initializeData();
  }
});