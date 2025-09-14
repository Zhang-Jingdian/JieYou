/**
 * ============================================================================
 * 心理测试页面逻辑文件
 * 解忧百宝箱小程序 - 心理健康评估和测试功能
 * 
 * 功能模块：
 * 1. 测试管理 - 测试列表展示、测试选择
 * 2. 测试执行 - 题目展示、答案收集、进度控制
 * 3. 结果计算 - 分数计算、结果分析、建议生成
 * 4. 历史记录 - 测试记录保存、历史查看
 * 5. 数据统计 - 测试数据分析、趋势展示
 * 
 * 数据结构：
 * - testList: 测试列表数据（抑郁、焦虑、压力等量表）
 * - currentTest: 当前进行的测试
 * - currentQuestionIndex: 当前题目索引
 * - selectedOption: 当前选中的选项
 * - answers: 答案数组
 * - showResult: 是否显示结果
 * - testResult: 测试结果数据
 * - loading: 加载状态标识
 * 
 * @author Zhang Jingdian
 * @date 2025-01-17
 * @version 1.0.0
 * ============================================================================
 */
Page({
  data: {
    // 测试列表数据
    testList: [
      {
        id: 1,
        title: '抑郁自评量表',
        description: '评估您的抑郁程度，了解心理健康状况',
        icon: '🧠',
        duration: 5,
        questionCount: 20,
        questions: [
          {
            question: '我觉得闷闷不乐，情绪低沉',
            options: [
              { label: 'A', text: '没有或很少时间' },
              { label: 'B', text: '小部分时间' },
              { label: 'C', text: '相当多时间' },
              { label: 'D', text: '绝大部分或全部时间' }
            ]
          },
          {
            question: '我觉得一天之中早晨最好',
            options: [
              { label: 'A', text: '绝大部分或全部时间' },
              { label: 'B', text: '相当多时间' },
              { label: 'C', text: '小部分时间' },
              { label: 'D', text: '没有或很少时间' }
            ]
          },
          {
            question: '我要哭或想哭',
            options: [
              { label: 'A', text: '没有或很少时间' },
              { label: 'B', text: '小部分时间' },
              { label: 'C', text: '相当多时间' },
              { label: 'D', text: '绝大部分或全部时间' }
            ]
          },
          {
            question: '我夜间睡眠不好',
            options: [
              { label: 'A', text: '没有或很少时间' },
              { label: 'B', text: '小部分时间' },
              { label: 'C', text: '相当多时间' },
              { label: 'D', text: '绝大部分或全部时间' }
            ]
          },
          {
            question: '我吃饭像平时一样多',
            options: [
              { label: 'A', text: '绝大部分或全部时间' },
              { label: 'B', text: '相当多时间' },
              { label: 'C', text: '小部分时间' },
              { label: 'D', text: '没有或很少时间' }
            ]
          }
        ]
      },
      {
        id: 2,
        title: '焦虑自评量表',
        description: '测试您的焦虑水平，识别焦虑症状',
        icon: '😰',
        duration: 4,
        questionCount: 15,
        questions: [
          {
            question: '我觉得比平常容易紧张或着急',
            options: [
              { label: 'A', text: '没有或很少时间' },
              { label: 'B', text: '小部分时间' },
              { label: 'C', text: '相当多时间' },
              { label: 'D', text: '绝大部分时间' }
            ]
          },
          {
            question: '我无缘无故感到害怕',
            options: [
              { label: 'A', text: '没有或很少时间' },
              { label: 'B', text: '小部分时间' },
              { label: 'C', text: '相当多时间' },
              { label: 'D', text: '绝大部分时间' }
            ]
          },
          {
            question: '我容易心里烦乱或觉得惊恐',
            options: [
              { label: 'A', text: '没有或很少时间' },
              { label: 'B', text: '小部分时间' },
              { label: 'C', text: '相当多时间' },
              { label: 'D', text: '绝大部分时间' }
            ]
          }
        ]
      },
      {
        id: 3,
        title: '压力测试量表',
        description: '评估您的压力水平和应对能力',
        icon: '💪',
        duration: 6,
        questionCount: 18,
        questions: [
          {
            question: '最近我感到工作或学习压力很大',
            options: [
              { label: 'A', text: '完全不符合' },
              { label: 'B', text: '基本不符合' },
              { label: 'C', text: '基本符合' },
              { label: 'D', text: '完全符合' }
            ]
          },
          {
            question: '我经常感到时间不够用',
            options: [
              { label: 'A', text: '完全不符合' },
              { label: 'B', text: '基本不符合' },
              { label: 'C', text: '基本符合' },
              { label: 'D', text: '完全符合' }
            ]
          }
        ]
      }
    ],
    // 当前测试状态
    currentTest: null,
    currentQuestionIndex: 0,
    selectedOption: null,
    answers: [],
    showResult: false,
    testResult: null,
    loading: false
  },

  onLoad: function (options) {
    // 页面加载时的初始化
    // 心理测试页面加载
  },

  onShow: function () {
    // 页面显示时重置状态
    this.resetTestState();
  },

  // 重置测试状态
  resetTestState: function() {
    this.setData({
      currentTest: null,
      currentQuestionIndex: 0,
      selectedOption: null,
      answers: [],
      showResult: false,
      testResult: null
    });
  },

  // 选择选项
  selectOption: function(e) {
    const option = e.currentTarget.dataset.option;
    this.setData({
      selectedOption: option
    });
  },

  // 下一题
  nextQuestion: function() {
    if (this.data.selectedOption === null) {
      wx.showToast({
        title: '请选择一个选项',
        icon: 'none'
      });
      return;
    }

    // 保存答案
    const answers = [...this.data.answers];
    answers[this.data.currentQuestionIndex] = this.data.selectedOption;
    
    const nextIndex = this.data.currentQuestionIndex + 1;
    
    if (nextIndex >= this.data.currentTest.questions.length) {
      // 测试完成，计算结果
      this.calculateResult(answers);
    } else {
      // 继续下一题
      this.setData({
        answers: answers,
        currentQuestionIndex: nextIndex,
        selectedOption: null
      });
    }
  },

  // 上一题
  prevQuestion: function() {
    if (this.data.currentQuestionIndex > 0) {
      const prevIndex = this.data.currentQuestionIndex - 1;
      this.setData({
        currentQuestionIndex: prevIndex,
        selectedOption: this.data.answers[prevIndex] || null
      });
    }
  },

  // 计算测试结果
  calculateResult: function(answers) {
    const testId = this.data.currentTest.id;
    let score = 0;
    let level = '';
    let description = '';
    let suggestions = [];

    // 根据不同测试类型计算分数
    if (testId === 1) { // 抑郁自评量表
      score = this.calculateDepressionScore(answers);
      if (score < 50) {
        level = '正常';
        description = '您的抑郁程度在正常范围内，心理状态良好。';
        suggestions = ['保持良好的生活习惯', '适当运动和社交', '保持积极心态'];
      } else if (score < 60) {
        level = '轻度抑郁';
        description = '您可能存在轻度的抑郁情绪，建议关注心理健康。';
        suggestions = ['寻求专业心理咨询', '增加户外活动', '与朋友家人多交流'];
      } else if (score < 70) {
        level = '中度抑郁';
        description = '您可能存在中度抑郁症状，建议及时寻求专业帮助。';
        suggestions = ['尽快咨询心理医生', '考虑专业治疗', '家人朋友的支持很重要'];
      } else {
        level = '重度抑郁';
        description = '您可能存在重度抑郁症状，强烈建议立即寻求专业医疗帮助。';
        suggestions = ['立即就医', '寻求专业治疗', '家人陪伴和支持'];
      }
    } else if (testId === 2) { // 焦虑自评量表
      score = this.calculateAnxietyScore(answers);
      if (score < 50) {
        level = '正常';
        description = '您的焦虑水平在正常范围内。';
        suggestions = ['保持规律作息', '适当放松', '保持乐观心态'];
      } else if (score < 60) {
        level = '轻度焦虑';
        description = '您可能存在轻度焦虑情绪。';
        suggestions = ['学习放松技巧', '规律运动', '减少咖啡因摄入'];
      } else {
        level = '中重度焦虑';
        description = '您的焦虑水平较高，建议寻求专业帮助。';
        suggestions = ['寻求心理咨询', '学习焦虑管理技巧', '考虑专业治疗'];
      }
    } else if (testId === 3) { // 压力测试
      score = this.calculateStressScore(answers);
      if (score < 40) {
        level = '低压力';
        description = '您的压力水平较低，能够很好地应对生活中的挑战。';
        suggestions = ['保持现有的应对方式', '继续保持工作生活平衡'];
      } else if (score < 70) {
        level = '中等压力';
        description = '您承受着中等程度的压力，需要注意调节。';
        suggestions = ['学习压力管理技巧', '适当休息和放松', '寻求支持'];
      } else {
        level = '高压力';
        description = '您的压力水平很高，需要及时调整和缓解。';
        suggestions = ['重新评估优先级', '寻求专业帮助', '改善生活方式'];
      }
    }

    const result = {
      testId: testId,
      testTitle: this.data.currentTest.title,
      score: score,
      level: level,
      description: description,
      suggestions: suggestions,
      completedAt: new Date().toISOString()
    };

    this.setData({
      testResult: result,
      showResult: true,
      answers: answers
    });

    // 保存测试结果到本地存储
    this.saveTestResult(result);
  },

  // 计算抑郁分数
  calculateDepressionScore: function(answers) {
    let score = 0;
    answers.forEach((answer, index) => {
      if (answer) {
        const value = answer.charCodeAt(0) - 65; // A=0, B=1, C=2, D=3
        // 第2题和第5题是反向计分
        if (index === 1 || index === 4) {
          score += (3 - value) * 25;
        } else {
          score += value * 25;
        }
      }
    });
    return Math.round(score / answers.length);
  },

  // 计算焦虑分数
  calculateAnxietyScore: function(answers) {
    let score = 0;
    answers.forEach(answer => {
      if (answer) {
        const value = answer.charCodeAt(0) - 65;
        score += value * 25;
      }
    });
    return Math.round(score / answers.length);
  },

  // 计算压力分数
  calculateStressScore: function(answers) {
    let score = 0;
    answers.forEach(answer => {
      if (answer) {
        const value = answer.charCodeAt(0) - 65;
        score += value * 25;
      }
    });
    return Math.round(score / answers.length);
  },

  // 保存测试结果
  saveTestResult: function(result) {
    try {
      let testHistory = wx.getStorageSync('testHistory') || [];
      testHistory.unshift(result);
      // 只保留最近20条记录
      if (testHistory.length > 20) {
        testHistory = testHistory.slice(0, 20);
      }
      wx.setStorageSync('testHistory', testHistory);
    } catch (e) {
      console.error('保存测试结果失败:', e);
    }
  },

  // 加载我的测试记录
  loadMyTests: function() {
    wx.request({
      url: getApp().globalData.apiBase + '/tests/my-records',
      method: 'GET',
      header: {
        'Authorization': 'Bearer ' + wx.getStorageSync('token')
      },
      success: (res) => {
        if (res.statusCode === 200) {
          this.setData({
            myTests: res.data.data || []
          });
        }
      },
      fail: () => {
        console.log('加载测试记录失败');
      }
    });
  },

  // 开始测试
  startTest: function(e) {
    const testId = e.currentTarget.dataset.id;
    const test = this.data.testList.find(item => item.id === testId);
    
    if (!test) {
      wx.showToast({
        title: '测试不存在',
        icon: 'error'
      });
      return;
    }
    
    this.setData({
      currentTest: test,
      currentQuestionIndex: 0,
      selectedOption: null,
      answers: [],
      showResult: false,
      testResult: null
    });
  },

  // 重新开始测试
  restartTest: function() {
    this.setData({
      currentQuestionIndex: 0,
      selectedOption: null,
      answers: [],
      showResult: false,
      testResult: null
    });
  },

  // 返回测试列表
  backToList: function() {
    this.resetTestState();
  },

  // 查看测试历史
  viewHistory: function() {
    wx.navigateTo({
      url: '/pages/test-history/test-history'
    });
  },

  // 分享功能
  onShareAppMessage: function() {
    return {
      title: '心理测试 - 了解自己的内心世界',
      path: '/pages/test/test'
    };
  }
});