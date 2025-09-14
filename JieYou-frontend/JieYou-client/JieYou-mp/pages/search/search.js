/**
 * ============================================================================
 * 搜索页面逻辑文件
 * 解忧百宝箱小程序 - 内容搜索和发现功能
 * 
 * 功能模块：
 * 1. 搜索功能 - 关键词搜索、实时搜索建议
 * 2. 搜索历史 - 历史记录管理、快速选择
 * 3. 搜索结果 - 结果展示、分类筛选
 * 4. 内容发现 - 热门内容、推荐算法
 * 5. 交互操作 - 点赞、评论、分享功能
 * 
 * 数据结构：
 * - searchKeyword: 当前搜索关键词
 * - searchResults: 搜索结果列表
 * - searchHistory: 搜索历史记录
 * - originalPosts: 原始帖子数据
 * - hasSearched: 是否已执行搜索
 * - loading: 加载状态标识
 * 
 * @author Zhang Jingdian
 * @date 2025-01-17
 * @version 1.0.0
 * ============================================================================
 */
const app = getApp();
Page({
  data: {
    searchKeyword: '',
    searchResults: [],
    searchHistory: [],
    hasSearched: false,
    loading: false,
    originalPosts: [
      {
        id: 1,
        title: '今天学会了一个超棒的放松技巧！',
        content: '分享一个我最近发现的深呼吸法，每天坚持5分钟，真的能让心情平静很多～',
        author: '小确幸',
        avatar: '/images/avatar1.png',
        images: ['/images/relax1.jpg'],
        likes: 42,
        comments: 8,
        shares: 3,
        tags: ['放松', '呼吸法', '心情'],
        topic: 'mood',
        createTime: '2小时前'
      },
      {
        id: 2,
        title: '推荐一本超治愈的书📚',
        content: '《小王子》真的是百读不厌，每次读都有新的感悟。特别是工作压力大的时候，翻几页就能找回内心的平静。',
        author: '书虫小姐',
        avatar: '/images/avatar2.png',
        images: ['/images/book1.jpg'],
        likes: 28,
        comments: 12,
        shares: 5,
        tags: ['阅读', '治愈', '推荐'],
        topic: 'hobby',
        createTime: '4小时前'
      },
      {
        id: 3,
        title: '晨跑打卡第30天！',
        content: '坚持晨跑一个月了，不仅身体变好了，心情也变得更积极。每天看着日出，感觉一整天都充满能量！',
        author: '跑步达人',
        avatar: '/images/avatar3.png',
        images: ['/images/running1.jpg'],
        likes: 56,
        comments: 15,
        shares: 7,
        tags: ['运动', '坚持', '正能量'],
        topic: 'exercise',
        createTime: '6小时前'
      },
      {
        id: 4,
        title: '分享一首超治愈的歌曲',
        content: '最近循环播放这首歌，每次听都能感受到温暖的力量，推荐给大家～',
        author: '音乐爱好者',
        avatar: '/images/avatar4.png',
        images: ['/images/music1.jpg'],
        likes: 35,
        comments: 6,
        shares: 4,
        tags: ['音乐', '治愈', '分享'],
        topic: 'music',
        createTime: '8小时前'
      },
      {
        id: 5,
        title: '今天做了超好吃的解压甜品',
        content: '心情不好的时候就喜欢做甜品，看着蛋糕在烤箱里慢慢成型，心情也跟着好起来了～',
        author: '甜品师',
        avatar: '/images/avatar5.png',
        images: ['/images/cake1.jpg'],
        likes: 48,
        comments: 10,
        shares: 6,
        tags: ['美食', '甜品', '解压'],
        topic: 'food',
        createTime: '1天前'
      }
    ]
  },

  onLoad: function (options) {
    this.loadSearchHistory();
  },

  onShow: function () {
    // 页面显示时刷新搜索历史
    this.loadSearchHistory();
  },

  // 加载搜索历史
  loadSearchHistory: function() {
    try {
      const history = wx.getStorageSync('searchHistory') || [];
      this.setData({
        searchHistory: history
      });
    } catch (e) {
      console.error('加载搜索历史失败:', e);
    }
  },

  // 保存搜索历史
  saveSearchHistory: function(keyword) {
    if (!keyword || keyword.trim() === '') return;
    
    let history = this.data.searchHistory;
    
    // 移除重复项
    history = history.filter(item => item !== keyword);
    
    // 添加到开头
    history.unshift(keyword);
    
    // 限制历史记录数量
    if (history.length > 10) {
      history = history.slice(0, 10);
    }
    
    this.setData({
      searchHistory: history
    });
    
    // 保存到本地存储
    try {
      wx.setStorageSync('searchHistory', history);
    } catch (e) {
      console.error('保存搜索历史失败:', e);
    }
  },



  // 搜索输入
  onSearchInput: function(e) {
    this.setData({
      searchKeyword: e.detail.value
    });
  },

  // 执行搜索
  performSearch: function() {
    const keyword = this.data.searchKeyword.trim();
    if (!keyword) return;

    this.setData({
      loading: true,
      hasSearched: true
    });

    // 保存搜索历史
    this.saveSearchHistory(keyword);

    // 模拟搜索延迟
    setTimeout(() => {
      this.searchPosts(keyword);
    }, 500);
  },

    // 搜索帖子 - 数据结构优化版本
  searchPosts: function(keyword) {
    const lowerKeyword = keyword.toLowerCase();
    
    // 使用预处理的搜索文本提升性能
    const results = this.data.originalPosts.filter(post => {
      // 如果没有预处理的搜索文本，则创建并缓存
      if (!post._searchText) {
        post._searchText = (post.title + ' ' + post.content + ' ' + (post.tags ? post.tags.join(' ') : '')).toLowerCase();
      }
      return post._searchText.includes(lowerKeyword);
    });

    // 批量更新减少渲染次数
    wx.nextTick(() => {
      this.setData({
        searchResults: results,
        loading: false
      });
    });
  },

  // 清空搜索
  clearSearch: function() {
    this.setData({
      searchKeyword: '',
      searchResults: [],
      hasSearched: false
    });
  },

  // 选择历史记录
  selectHistory: function(e) {
    const keyword = e.currentTarget.dataset.keyword;
    this.setData({
      searchKeyword: keyword
    });
    this.performSearch();
  },

  // 删除历史记录
  deleteHistory: function(e) {
    const keyword = e.currentTarget.dataset.keyword;
    let history = this.data.searchHistory.filter(item => item !== keyword);
    
    this.setData({
      searchHistory: history
    });
    
    try {
      wx.setStorageSync('searchHistory', history);
    } catch (e) {
      console.error('删除搜索历史失败:', e);
    }
  },

  // 清空历史记录
  clearHistory: function() {
    wx.showModal({
      title: '提示',
      content: '确定要清空所有搜索历史吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            searchHistory: []
          });
          
          try {
            wx.removeStorageSync('searchHistory');
          } catch (e) {
            console.error('清空搜索历史失败:', e);
          }
        }
      }
    });
  },



  // 查看帖子详情
  viewPostDetail: function(e) {
    const postId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/index/detail/detail?id=${postId}`
    });
  },

  // 分享页面
  onShareAppMessage: function(res) {
    return {
      title: '解忧百宝箱 - 搜索发现更多精彩内容',
      path: '/pages/search/search',
      imageUrl: '/images/share-search.png'
    };
  },

  // 分享到朋友圈
  onShareTimeline: function() {
    return {
      title: '解忧百宝箱 - 搜索发现更多精彩内容',
      imageUrl: '/images/share-search.png'
    };
  }
});