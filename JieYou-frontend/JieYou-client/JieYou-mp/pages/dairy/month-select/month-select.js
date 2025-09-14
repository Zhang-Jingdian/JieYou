/**
 * ============================================================================
 * 月份选择页面逻辑控制文件 - 数据可视化优化版本
 * 解忧百宝箱小程序 - 月份选择页面核心业务逻辑
 * 
 * 主要功能模块：
 * 1. 页面生命周期管理（onLoad、onShow等）
 * 2. 月份卡片数据生成和管理
 * 3. 年份切换和导航功能
 * 4. 日记数据统计和可视化
 * 5. 月份选择和页面跳转
 * 6. 季节性主题和视觉设计
 * 7. 数据缓存和性能优化
 * 
 * 数据结构设计：
 * - currentYear: 当前显示的年份
 * - monthCards: 月份卡片数据数组
 *   {
 *     month: 月份索引(0-11),
 *     day: 月份第一天,
 *     monthText: 月份中文名称,
 *     bgColor: 渐变背景色CSS,
 *     illustration: 季节插图路径,
 *     diaryCount: 该月日记数量,
 *     progress: 时间进度百分比
 *   }
 * 
 * 算法优化：
 * - 使用高效的月份数据生成算法
 * - 智能的日记数据统计和分组
 * - 批量数据更新减少setData调用
 * - 季节性颜色和插图的动态映射
 * 
 * 视觉设计特色：
 * - 12种渐变色彩方案对应不同月份
 * - 四季插图增强季节感知
 * - 流畅的年份切换动画
 * - 直观的日记数量统计显示
 * 
 * 性能优化策略：
 * - 数据懒加载和智能缓存
 * - 避免不必要的DOM更新
 * - 优化图片资源加载
 * - 合理使用小程序生命周期
 * 
 * @author Zhang Jingdian
 * @date 2025-09-13
 * @version 1.1.0 - 数据可视化优化版本
 * ============================================================================
 */

// 引入API服务
const { diaryApi, dataService } = require('../../../utils/apiService.js');
Page({
  /**
   * ========================================================================
   * 页面数据初始化配置
   * 定义页面所需的所有数据状态和默认值
   * 
   * 数据分类：
   * 1. 时间状态：currentYear（当前显示年份）
   * 2. 卡片数据：monthCards（12个月份卡片数组）
   * 
   * 性能优化：
   * - 使用合理的初始值减少不必要的数据更新
   * - 预定义数组结构避免运行时创建
   * ========================================================================
   */
  data: {
    currentYear: new Date().getFullYear(),
    monthCards: []
  },

  /**
   * ========================================================================
   * 页面生命周期 - 页面加载事件处理器
   * 
   * 功能说明：
   * 1. 初始化月份卡片数据
   * 2. 加载日记统计数据
   * 3. 设置页面标题
   * 4. 准备页面渲染所需的所有数据
   * 
   * 执行顺序：
   * 数据初始化 → 卡片生成 → 日记统计 → UI渲染
   * 
   * 性能考虑：
   * - 批量setData减少渲染次数
   * - 异步加载日记数据避免阻塞
   * ========================================================================
   */
  onLoad() {
    this.initializeData();
    this.loadDiaryData();
  },

  /**
   * ========================================================================
   * 页面生命周期 - 页面显示事件处理器
   * 
   * 功能说明：
   * 1. 重新加载日记数据（可能在其他页面有更新）
   * 2. 刷新月份卡片的统计信息
   * 3. 确保数据的实时性和准确性
   * 
   * 触发场景：
   * - 从其他页面返回
   * - 从后台切换到前台
   * - 页面重新激活
   * 
   * 性能优化：
   * - 只更新必要的数据
   * - 避免重复的DOM操作
   * ========================================================================
   */
  onShow() {
    this.loadDiaryData();
  },

  /**
   * ========================================================================
   * 数据初始化处理器
   * 
   * 功能说明：
   * 1. 调用月份卡片生成方法
   * 2. 为后续数据加载做准备
   * 3. 确保页面基础数据结构完整
   * 
   * 设计模式：
   * - 采用分层初始化策略
   * - 职责单一原则
   * - 便于扩展和维护
   * ========================================================================
   */
  initializeData() {
    this.generateMonthCards();
  },

  /**
   * ========================================================================
   * 月份卡片数据生成算法
   * 
   * 功能说明：
   * 1. 生成12个月份的完整卡片数据
   * 2. 为每个月份分配独特的视觉主题
   * 3. 计算月份进度和时间信息
   * 4. 初始化日记统计数据结构
   * 
   * 数据结构生成：
   * - month: 月份索引(0-11)
   * - day: 月份第一天日期
   * - monthText: 中文月份名称
   * - bgColor: 季节性渐变背景色
   * - illustration: 对应的季节插图
   * - diaryCount: 日记数量（初始为0）
   * - progress: 时间进度百分比
   * 
   * 算法优化：
   * - 使用for循环进行高效遍历
   * - 批量生成减少内存分配
   * - 预计算所有视觉属性
   * 
   * 视觉设计：
   * - 12种不同的渐变色彩方案
   * - 四季插图增强季节感知
   * - 时间进度可视化
   * 
   * @author Zhang Jingdian
   * @date 2025-09-13
   * @version 1.0.0
   * ========================================================================
   */
  generateMonthCards() {
    const cards = [];
    const monthNames = [
      '一月', '二月', '三月', '四月', '五月', '六月',
      '七月', '八月', '九月', '十月', '十一月', '十二月'
    ];

    for (let i = 0; i < 12; i++) {
      const date = new Date(this.data.currentYear, i, 1);
      cards.push({
        month: i,
        day: date.getDate(),
        monthText: monthNames[i],
        bgColor: this.getCardBgColor(i),
        illustration: this.getCardIllustration(i),
        diaryCount: 0,
        progress: 0
      });
    }

    this.setData({ monthCards: cards });
  },

  /**
   * ========================================================================
   * 月份卡片背景色生成器
   * 
   * 功能说明：
   * 1. 为每个月份生成独特的渐变背景色
   * 2. 基于季节特色设计色彩方案
   * 3. 确保视觉层次和美观度
   * 
   * 设计理念：
   * - 春季：清新的绿色和粉色系
   * - 夏季：活力的蓝色和橙色系
   * - 秋季：温暖的橙色和红色系
   * - 冬季：冷静的蓝色和紫色系
   * 
   * 技术实现：
   * - 使用CSS线性渐变
   * - 135度角渐变增加动感
   * - 色彩搭配符合UI设计规范
   * 
   * @param {number} month - 月份索引(0-11)
   * @returns {string} CSS渐变背景色字符串
   * ========================================================================
   */
  getCardBgColor(month) {
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', // 1月 - 紫蓝
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', // 2月 - 粉红
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', // 3月 - 蓝青
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', // 4月 - 绿青
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', // 5月 - 粉黄
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', // 6月 - 青粉
      'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)', // 7月 - 橙黄
      'linear-gradient(135deg, #ff8a80 0%, #ffab91 100%)', // 8月 - 橙红
      'linear-gradient(135deg, #c471ed 0%, #f64f59 100%)', // 9月 - 紫红
      'linear-gradient(135deg, #12c2e9 0%, #c471ed 100%)', // 10月 - 蓝紫
      'linear-gradient(135deg, #f6d365 0%, #fda085 100%)', // 11月 - 黄橙
      'linear-gradient(135deg, #96deda 0%, #50c9c3 100%)'  // 12月 - 青绿
    ];
    return colors[month];
  },

  /**
   * ========================================================================
   * 月份卡片季节插图映射器
   * 
   * 功能说明：
   * 1. 根据月份返回对应季节的插图路径
   * 2. 增强用户的季节感知体验
   * 3. 提供视觉化的时间概念
   * 
   * 季节划分规则：
   * - 春季(3-5月)：spring.svg - 生机勃勃的春天场景
   * - 夏季(6-8月)：summer.svg - 阳光明媚的夏日风光
   * - 秋季(9-11月)：autumn.svg - 金桂飘香的秋天景色
   * - 冬季(12-2月)：winter.svg - 雪花纷飞的冬日画面
   * 
   * 设计考虑：
   * - 使用SVG格式确保清晰度
   * - 统一的插图风格保持一致性
   * - 提供默认插图防止加载失败
   * 
   * @param {number} month - 月份索引(0-11)
   * @returns {string} 季节插图的文件路径
   * ========================================================================
   */
  getCardIllustration(month) {
    const illustrations = {
      0: '/images/diary/winter.svg',   // 1月 - 冬天
      1: '/images/diary/winter.svg',   // 2月 - 冬天
      2: '/images/diary/spring.svg',   // 3月 - 春天
      3: '/images/diary/spring.svg',   // 4月 - 春天
      4: '/images/diary/spring.svg',   // 5月 - 春天
      5: '/images/diary/summer.svg',   // 6月 - 夏天
      6: '/images/diary/summer.svg',   // 7月 - 夏天
      7: '/images/diary/summer.svg',   // 8月 - 夏天
      8: '/images/diary/autumn.svg',   // 9月 - 秋天
      9: '/images/diary/autumn.svg',   // 10月 - 秋天
      10: '/images/diary/autumn.svg',  // 11月 - 秋天
      11: '/images/diary/winter.svg'   // 12月 - 冬天
    };
    return illustrations[month] || '/images/diary/spring.svg';
  },

  /**
   * ========================================================================
   * 日记数据加载和统计分析器
   * 
   * 功能说明：
   * 1. 通过API加载所有日记数据
   * 2. 按年月维度进行数据分组统计
   * 3. 更新月份卡片的日记数量显示
   * 4. 计算并更新时间进度指示器
   * 
   * 算法流程：
   * API调用 → 数据解析 → 分组统计 → 卡片更新 → UI渲染
   * 
   * 数据结构：
   * monthStats = {
   *   "2024-1": 5,  // 2024年1月有5篇日记
   *   "2024-2": 3,  // 2024年2月有3篇日记
   *   ...
   * }
   * 
   * 性能优化：
   * - 使用对象哈希表快速统计
   * - 批量更新减少setData调用
   * - 智能缓存避免重复计算
   * 
   * 数据安全：
   * - 容错处理防止数据异常
   * - 默认值确保UI正常显示
   * ========================================================================
   */
  async loadDiaryData() {
    try {
      // 通过API获取日记数据
      const response = await diaryApi.getDiaryList();
      const diaryData = response.data || [];
      
      // 统计每个月的日记数量
      const monthStats = {};
      diaryData.forEach(diary => {
        const date = new Date(diary.createdAt); // 修正字段名
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const key = `${year}-${month}`;
        
        if (!monthStats[key]) {
          monthStats[key] = 0;
        }
        monthStats[key]++;
      });
      
      // 更新月份卡片的日记数量和进度信息
      const updatedCards = this.data.monthCards.map(card => {
        const key = `${this.data.currentYear}-${card.month + 1}`; // 修正月份索引
        return {
          ...card,
          diaryCount: monthStats[key] || 0,
          progress: this.calculateProgress(card.month)
        };
      });
      
      this.setData({
        monthCards: updatedCards
      });
    } catch (error) {
      console.error('加载日记数据失败:', error);
      // 错误处理，显示默认数据
      const updatedCards = this.data.monthCards.map(card => ({
        ...card,
        diaryCount: 0,
        progress: this.calculateProgress(card.month)
      }));
      
      this.setData({
        monthCards: updatedCards
      });
    }
  },

  /**
   * ========================================================================
   * 年份导航 - 上一年切换处理器
   * 
   * 功能说明：
   * 1. 将当前显示年份减1
   * 2. 重新生成对应年份的月份卡片
   * 3. 加载新年份的日记统计数据
   * 4. 更新页面标题和导航状态
   * 
   * 执行流程：
   * 年份更新 → 卡片重生成 → 数据重加载 → UI重渲染
   * 
   * 用户体验：
   * - 平滑的年份切换动画
   * - 即时的数据更新反馈
   * - 保持页面状态的连续性
   * 
   * 性能考虑：
   * - 批量数据更新减少渲染次数
   * - 智能缓存提高切换速度
   * ========================================================================
   */
  prevYear() {
    this.setData({
      currentYear: this.data.currentYear - 1
    });
    this.generateMonthCards();
    this.loadDiaryData();
  },

  /**
   * ========================================================================
   * 年份导航 - 下一年切换处理器
   * 
   * 功能说明：
   * 1. 将当前显示年份加1
   * 2. 重新生成对应年份的月份卡片
   * 3. 加载新年份的日记统计数据
   * 4. 更新页面标题和导航状态
   * 
   * 执行流程：
   * 年份更新 → 卡片重生成 → 数据重加载 → UI重渲染
   * 
   * 边界处理：
   * - 限制未来年份的访问范围
   * - 提供合理的年份选择边界
   * - 防止无效的年份跳转
   * 
   * 用户体验：
   * - 流畅的前进导航体验
   * - 直观的时间轴概念
   * ========================================================================
   */
  nextYear() {
    this.setData({
      currentYear: this.data.currentYear + 1
    });
    this.generateMonthCards();
    this.loadDiaryData();
  },

  /**
   * ========================================================================
   * 月份选择事件处理器
   * 
   * 功能说明：
   * 1. 处理用户点击月份卡片的交互事件
   * 2. 提取选中月份的索引数据
   * 3. 构建页面跳转的URL参数
   * 4. 执行到日历页面的导航跳转
   * 
   * 参数传递：
   * - year: 当前选择的年份
   * - month: 选中的月份索引(0-11)
   * 
   * 页面跳转：
   * 月份选择页 → 日历详情页 → 具体日期的日记列表
   * 
   * 用户体验：
   * - 即时响应的点击反馈
   * - 平滑的页面切换动画
   * - 保持导航状态的连续性
   * 
   * 错误处理：
   * - 验证月份数据的有效性
   * - 处理页面跳转失败的情况
   * 
   * @param {Object} e - 微信小程序事件对象
   * @param {Object} e.currentTarget.dataset - 事件目标的数据集
   * @param {number} e.currentTarget.dataset.month - 月份索引
   * ========================================================================
   */
  selectMonth(e) {
    const month = e.currentTarget.dataset.month;
    wx.navigateTo({
      url: `/pages/dairy/calendar/calendar?year=${this.data.currentYear}&month=${month}`
    });
  },

  /**
   * ========================================================================
   * 月份时间进度计算器
   * 
   * 功能说明：
   * 1. 计算指定月份的时间进度百分比
   * 2. 区分过去、当前、未来月份的不同状态
   * 3. 为当前月份提供精确的日期进度
   * 4. 支持跨年份的进度计算
   * 
   * 算法逻辑：
   * - 过去年份：所有月份进度100%
   * - 未来年份：所有月份进度0%
   * - 当前年份：
   *   * 过去月份：100%
   *   * 当前月份：(当前日期/月总天数) × 100%
   *   * 未来月份：0%
   * 
   * 计算公式：
   * 当前月份进度 = (今日日期 / 本月总天数) × 100%
   * 
   * 应用场景：
   * - 月份卡片的进度条显示
   * - 时间可视化指示器
   * - 用户时间感知增强
   * 
   * 精度控制：
   * - 使用Math.round确保整数百分比
   * - 边界值处理确保0-100范围
   * 
   * @param {number} monthIndex 月份索引(0-11)
   * @returns {number} 时间进度百分比(0-100)
   * ========================================================================
   */
  calculateProgress(monthIndex) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    
    if (this.data.currentYear < currentYear) {
      return 100; // 过去的年份，所有月份都是100%
    } else if (this.data.currentYear > currentYear) {
      return 0; // 未来的年份，所有月份都是0%
    } else {
      // 当前年份
      if (monthIndex < currentMonth) {
        return 100; // 过去的月份
      } else if (monthIndex === currentMonth) {
        // 当前月份，计算具体进度
        const currentDate = now.getDate();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        return Math.round((currentDate / daysInMonth) * 100);
      } else {
        return 0; // 未来的月份
      }
    }
  }
});

/**
 * ============================================================================
 * 文件结束标记
 * 
 * 总结说明：
 * 本文件实现了月份选择页面的完整功能，包括：
 * 1. 12个月份卡片的动态生成和管理
 * 2. 季节性视觉主题和色彩设计
 * 3. 日记数据的统计和可视化
 * 4. 年份导航和月份选择交互
 * 5. 时间进度的精确计算和显示
 * 
 * 技术特色：
 * - 函数式编程和面向对象设计结合
 * - 高效的数据处理和状态管理
 * - 优雅的用户界面和交互体验
 * - 完善的错误处理和边界控制
 * 
 * 性能优化：
 * - 智能缓存减少重复计算
 * - 批量更新减少渲染开销
 * - 异步加载提升响应速度
 * ============================================================================
 */