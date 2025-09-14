/**
 * ============================================================================
 * 文章详情页逻辑控制文件
 * 解忧百宝箱小程序 - 展示帖子详细内容、评论、点赞、收藏等功能
 * 
 * 功能模块：
 * 1. 文章详情展示 - 标题、内容、图片轮播、标签等
 * 2. 作者信息管理 - 头像、昵称、关注状态
 * 3. 互动功能 - 点赞、收藏、评论、分享
 * 4. 评论系统 - 评论列表、发表评论、评论点赞
 * 5. 图片预览 - 轮播图切换、全屏预览
 * 6. 页面分享 - 微信好友、朋友圈分享
 * 7. 数据加载 - 文章详情、评论数据获取
 * 8. 用户交互 - 输入框管理、状态切换
 * 
 * 数据结构：
 * - post: 文章详情对象（标题、内容、图片、作者等）
 * - comments: 评论列表数组
 * - commentText: 评论输入内容
 * - loading: 页面加载状态
 * - currentImageIndex: 当前轮播图索引
 * 
 * @author Zhang Jingdian
 * @date 2025-09-13
 * @version 1.0.0
 * ============================================================================
 */

Page({
  data: {
    postId: '',
    post: {},
    comments: [],
    showCommentInput: false,
    commentText: '',
    loading: true,
    currentImageIndex: 0,
    // 回复功能相关数据
    replyInfo: {
      show: false,
      commentId: '',
      replyId: '',
      userName: ''
    }
  },

  /**
   * 页面加载生命周期函数
   * 功能说明：
   * - 获取页面传递的文章ID参数
   * - 初始化页面数据状态
   * - 加载文章详情和评论数据
   * 
   * 执行流程：
   * 1. 从页面参数中获取文章ID
   * 2. 设置当前文章ID到页面数据
   * 3. 并行加载文章详情和评论列表
   * 
   * @param {Object} options 页面参数对象
   * @param {string} options.id 文章ID
   */
  onLoad: function(options) {
    const postId = options.id;
    if (postId) {
      this.setData({ postId });
      this.loadPostDetail(postId);
      this.loadComments(postId);
    }
  },

  /**
   * 加载文章详情数据
   * 功能说明：
   * - 根据文章ID获取详细信息
   * - 包含标题、内容、图片、作者等完整数据
   * - 设置页面加载状态管理
   * 
   * 业务逻辑：
   * 1. 模拟从服务器获取文章数据
   * 2. 构建完整的文章对象结构
   * 3. 更新页面数据和加载状态
   * 
   * @param {string} postId 文章唯一标识ID
   */
  loadPostDetail: function(postId) {
    // 从全局数据获取帖子信息，保持点赞状态同步
    const app = getApp();
    const globalPosts = app.globalData.posts || [];
    
    // 查找对应的帖子
    let post = globalPosts.find(p => p.postId == postId);
    
    // 如果全局数据中没有找到，使用默认数据
    if (!post) {
      post = {
        postId: postId,
        userId: 101,
        title: '今天学会了一个超棒的放松技巧！',
        content: '分享一个我最近发现的深呼吸法，每天坚持5分钟，真的能让心情平静很多～大家也可以试试看，真的很有效果！\n\n具体方法：\n1. 找一个安静的地方坐下\n2. 慢慢吸气4秒\n3. 屏住呼吸4秒\n4. 慢慢呼气4秒\n5. 重复这个过程\n\n坚持下去，你会发现内心越来越平静，压力也会慢慢释放。希望对大家有帮助！',
        imagesUrl: ['/images/relax1.svg'],
        likeCount: 42,
        saveCount: 15,
        commentCount: 8,
        status: 'published',
        createdAt: '2025-01-17T10:00:00Z',
        updatedAt: '2025-01-17T10:00:00Z',
        author: '小确幸',
        avatar: '/images/avatar1.svg',
        isLiked: false,
        topic: 'mood',
        createTime: '2小时前'
      };
    }
    
    this.setData({
      post: post,
      loading: false
    });
  },

  /**
   * 加载文章评论列表
   * 功能说明：
   * - 获取指定文章的所有评论数据
   * - 包含评论内容、用户信息、点赞状态等
   * - 支持评论的交互功能数据
   * 
   * 数据结构：
   * - 用户信息：头像、昵称、ID
   * - 评论内容：文本、时间、点赞数
   * - 交互状态：是否已点赞
   * 
   * @param {string} postId 文章唯一标识ID
   */
  loadComments: function(postId) {
    // 模拟评论数据，包含楼中楼回复
    const mockComments = [
      {
        id: 'comment1',
        user: {
          id: 'user2',
          name: '匿名同学B',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100'
        },
        content: '你的苦恼我已经明白了，请继续努力！我也有考试焦虑，这个方法真的很有用，谢谢分享💪',
        createTime: '1小时前',
        likes: 23,
        isLiked: false,
        replies: [
          {
            id: 'reply1',
            user: {
              id: 'user6',
              name: '学习达人小王',
              avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100'
            },
            content: '谢谢你的鼓励！一起加油💪',
            createTime: '50分钟前',
            replyTo: '匿名同学B'
          }
        ]
      },
      {
        id: 'comment2',
        user: {
          id: 'user3',
          name: '温暖的陌生人',
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100'
        },
        content: '感谢分享！每个在深夜焦虑的同学都不孤单，我们一起加油。你已经很棒了，相信自己❤️',
        createTime: '30分钟前',
        likes: 18,
        isLiked: true,
        replies: [
          {
            id: 'reply2',
            user: {
              id: 'user7',
              name: '小助手',
              avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100'
            },
            content: '说得太好了！',
            createTime: '25分钟前',
            replyTo: '温暖的陌生人'
          },
          {
            id: 'reply3',
            user: {
              id: 'user8',
              name: '路过的同学',
              avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100'
            },
            content: '我也深有同感',
            createTime: '20分钟前',
            replyTo: '小助手'
          }
        ]
      },
      {
        id: 'comment3',
        user: {
          id: 'user4',
          name: '过来人学长',
          avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100'
        },
        content: '作为过来人想说，考试焦虑很正常，你能主动寻找解决方法已经很勇敢了。这个呼吸法我大学时也用过，坚持下去会有效果的！',
        createTime: '15分钟前',
        likes: 15,
        isLiked: false,
        replies: []
      },
      {
        id: 'comment4',
        user: {
          id: 'user5',
          name: '同路人',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100'
        },
        content: '看到这个帖子突然想哭，最近压力真的好大。谢谢你的分享，让我知道不是只有我一个人在struggle。我们都会好起来的🌈',
        createTime: '5分钟前',
        likes: 8,
        isLiked: false,
        replies: []
      }
    ];

    this.setData({
      comments: mockComments
    });
  },

  /**
   * 返回上一页导航
   * 功能说明：
   * - 触发微信小程序页面返回操作
   * - 回到上一个页面栈中的页面
   * 
   * 使用场景：
   * - 用户点击返回按钮
   * - 完成页面浏览后的退出操作
   */
  goBack: function() {
    wx.navigateBack();
  },

  /**
   * 切换用户关注状态
   * 功能说明：
   * - 切换当前文章作者的关注状态
   * - 更新UI显示和用户反馈
   * - 提供即时的操作结果提示
   * 
   * 交互逻辑：
   * 1. 获取当前关注状态并取反
   * 2. 更新页面数据中的关注状态
   * 3. 显示操作成功的Toast提示
   * 
   * 注意：实际项目中需要调用API同步到服务器
   */
  toggleFollow: function() {
    const post = this.data.post;
    post.user.isFollowed = !post.user.isFollowed;
    
    this.setData({ post });
    
    wx.showToast({
      title: post.user.isFollowed ? '关注成功' : '取消关注',
      icon: 'success'
    });
  },

  /**
   * 轮播图切换事件处理
   * 功能说明：
   * - 监听轮播图的滑动切换事件
   * - 更新当前显示图片的索引
   * - 用于指示器状态同步
   * 
   * 事件参数：
   * @param {Object} e 轮播图切换事件对象
   * @param {number} e.detail.current 当前显示图片的索引
   */
  onSwiperChange: function(e) {
    this.setData({
      currentImageIndex: e.detail.current
    });
  },

  /**
   * 图片预览功能 - 优化版本
   * 功能说明：
   * - 调用微信小程序原生图片预览
   * - 支持多图片浏览和缩放
   * - 从当前点击的图片开始预览
   * - 集成图片缓存机制提升性能
   * 
   * 预览特性：
   * - 全屏显示图片
   * - 支持手势缩放和滑动切换
   * - 显示图片序号和总数
   * - 预加载相关图片
   * 
   * @param {Object} e 点击事件对象
   */
  previewImage: function(e) {
    const urls = e.currentTarget.dataset.urls;
    const current = e.currentTarget.dataset.current;
    
    // 预加载所有图片提升用户体验
    const imageCache = require('../../../utils/imageCache');
    imageCache.preload(urls);
    
    wx.previewImage({
      urls: urls,
      current: current
    });
  },

  /**
   * 切换文章点赞状态
   * 功能说明：
   * - 切换当前文章的点赞状态
   * - 实时更新点赞数量统计
   * - 提供点赞成功的视觉反馈
   * 
   * 核心逻辑：
   * 1. 获取当前点赞状态并取反
   * 2. 根据点赞状态增减点赞数量
   * 3. 更新页面数据显示
   * 4. 点赞时显示爱心动画效果
   * 
   * 用户体验优化：
   * - 即时响应，无需等待网络请求
   * - 点赞时显示爱心图标增强反馈
   */
  toggleLike: function(e) {
    // 安全检查事件对象
    if (e && e.stopPropagation) {
      e.stopPropagation();
    }
    
    const post = this.data.post;
    const newIsLiked = !post.isLiked;
    const newLikeCount = Math.max(0, (post.likeCount || post.likes || 0) + (newIsLiked ? 1 : -1));
    
    // 更新本地数据
    post.isLiked = newIsLiked;
    post.likeCount = newLikeCount;
    post.likes = newLikeCount; // 兼容旧字段名
    
    this.setData({ post });
    
    // 同步更新全局数据
    const app = getApp();
    const globalPosts = app.globalData.posts || [];
    const globalPostIndex = globalPosts.findIndex(p => p.postId == post.postId);
    
    if (globalPostIndex !== -1) {
      globalPosts[globalPostIndex].isLiked = newIsLiked;
      globalPosts[globalPostIndex].likeCount = newLikeCount;
      app.globalData.posts = globalPosts;
    }
    
    // 点赞动画效果已移除toast提示
  },

  /**
   * 切换评论输入框显示状态
   * 功能说明：
   * - 控制评论输入框的显示和隐藏
   * - 提供用户评论功能的入口
   * 
   * 交互逻辑：
   * - 点击评论按钮显示输入框
   * - 再次点击或完成评论后隐藏
   */
  showCommentInput: function() {
    this.setData({
      showCommentInput: !this.data.showCommentInput
    });
  },

  /**
   * 评论内容输入处理
   * 功能说明：
   * - 监听评论输入框的内容变化
   * - 实时更新评论文本数据
   * 
   * @param {Object} e 输入事件对象
   * @param {string} e.detail.value 当前输入的文本内容
   */
  onCommentInput: function(e) {
    this.setData({
      commentText: e.detail.value
    });
  },

  /**
   * 提交用户评论或回复
   * 功能说明：
   * - 处理用户评论和回复的提交逻辑
   * - 验证评论内容的有效性
   * - 更新评论列表和统计数据
   * - 支持楼中楼回复功能
   * 
   * 业务流程：
   * 1. 验证评论内容不为空
   * 2. 判断是评论还是回复
   * 3. 构建新评论/回复对象数据
   * 4. 添加到对应位置
   * 5. 更新统计数据
   * 6. 清空输入框并隐藏
   * 7. 显示提交成功反馈
   */
  submitComment: function() {
    const commentText = this.data.commentText.trim();
    const replyInfo = this.data.replyInfo;
    
    if (!commentText) {
      wx.showToast({
        title: '请输入评论内容',
        icon: 'none'
      });
      return;
    }

    const currentUser = {
      id: 'current_user',
      name: '我',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'
    };

    if (replyInfo.show) {
      // 处理回复
      const newReply = {
        id: 'reply_' + Date.now(),
        user: currentUser,
        content: commentText,
        createTime: '刚刚',
        replyTo: replyInfo.userName
      };

      // 找到对应的评论并添加回复
      const comments = this.data.comments.map(comment => {
        if (comment.id === replyInfo.commentId) {
          if (!comment.replies) {
            comment.replies = [];
          }
          comment.replies.push(newReply);
        }
        return comment;
      });

      this.setData({
        comments: comments,
        commentText: '',
        showCommentInput: false,
        replyInfo: {
          show: false,
          commentId: '',
          replyId: '',
          userName: ''
        }
      });

      wx.showToast({
        title: '回复成功',
        icon: 'success'
      });
    } else {
      // 处理普通评论
      const newComment = {
        id: 'comment_' + Date.now(),
        user: currentUser,
        content: commentText,
        createTime: '刚刚',
        likes: 0,
        isLiked: false,
        replies: []
      };

      // 添加到评论列表
      const comments = [newComment, ...this.data.comments];
      const post = this.data.post;
      post.comments += 1;

      this.setData({
        comments: comments,
        post: post,
        commentText: '',
        showCommentInput: false
      });

      wx.showToast({
        title: '评论成功',
        icon: 'success'
      });
    }
  },

  /**
   * 切换文章收藏状态
   * 功能说明：
   * - 切换当前文章的收藏状态
   * - 实时更新收藏数量统计
   * - 同步收藏状态到用户数据
   * 
   * 状态管理：
   * 1. 获取当前收藏状态并取反
   * 2. 根据新状态计算收藏数量
   * 3. 更新页面显示数据
   * 4. 记录操作日志
   * 
   * 注意：实际项目中需要调用API持久化收藏状态
   */
  toggleCollect: function() {
    const post = this.data.post;
    const newCollectedState = !post.isCollected;
    const newCollectCount = newCollectedState ? post.collects + 1 : post.collects - 1;
    
    this.setData({
      'post.isCollected': newCollectedState,
      'post.collects': newCollectCount
    });
    
    // 这里应该调用API更新收藏状态
    // 收藏状态已更新
  },

  /**
   * 显示回复输入框
   * 功能说明：
   * - 点击回复按钮时显示回复输入框
   * - 设置回复目标信息
   * 
   * @param {Object} e 事件对象
   */
  showReplyInput: function(e) {
    const { id, user, replyId } = e.currentTarget.dataset;
    
    this.setData({
      replyInfo: {
        show: true,
        commentId: id,
        replyId: replyId || '',
        userName: user
      },
      showCommentInput: true
    });
  },

  /**
   * 取消回复
   * 功能说明：
   * - 隐藏回复输入框
   * - 清空回复信息
   */
  cancelReply: function() {
    this.setData({
      replyInfo: {
        show: false,
        commentId: '',
        replyId: '',
        userName: ''
      },
      commentText: ''
    });
  },

  /**
   * 切换评论点赞状态
   * 功能说明：
   * - 切换指定评论的点赞状态
   * - 实时更新评论点赞数量
   * - 支持多个评论独立的点赞状态
   * 
   * 处理逻辑：
   * 1. 从事件对象获取评论ID
   * 2. 在评论列表中查找对应评论
   * 3. 切换点赞状态并更新数量
   * 4. 刷新页面评论列表显示
   * 
   * @param {Object} e 点击事件对象
   * @param {string} e.currentTarget.dataset.id 评论唯一标识ID
   */
  toggleCommentLike: function(e) {
    const commentId = e.currentTarget.dataset.id;
    const comments = this.data.comments;
    
    const commentIndex = comments.findIndex(comment => comment.id === commentId);
    if (commentIndex !== -1) {
      comments[commentIndex].isLiked = !comments[commentIndex].isLiked;
      comments[commentIndex].likes += comments[commentIndex].isLiked ? 1 : -1;
      
      this.setData({ comments });
    }
  },

  /**
   * 文章分享功能
   * 功能说明：
   * - 提供多种分享方式选择
   * - 显示分享操作选择面板
   * - 处理不同分享渠道的逻辑
   * 
   * 分享选项：
   * 1. 分享给朋友 - 微信好友分享
   * 2. 分享到朋友圈 - 微信朋友圈分享
   * 3. 复制链接 - 复制文章链接到剪贴板
   * 
   * 交互流程：
   * - 显示底部操作选择面板
   * - 用户选择分享方式
   * - 执行对应的分享逻辑
   * - 提供操作结果反馈
   */
  sharePost: function() {
    wx.showActionSheet({
      itemList: ['分享给朋友', '分享到朋友圈', '复制链接'],
      success: (res) => {
        const actions = ['分享给朋友', '分享到朋友圈', '复制链接'];
        wx.showToast({
          title: actions[res.tapIndex] + '功能开发中',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 微信好友分享配置
   * 功能说明：
   * - 配置分享给微信好友的内容
   * - 设置分享标题、路径和封面图
   * - 确保分享链接能正确跳转到当前文章
   * 
   * 分享配置：
   * - title: 使用文章标题作为分享标题
   * - path: 包含文章ID的页面路径
   * - imageUrl: 使用文章首图作为分享封面
   * 
   * @returns {Object} 分享配置对象
   */
  onShareAppMessage: function() {
    const post = this.data.post;
    return {
      title: post.title,
      path: `/pages/index/detail/detail?id=${post.id}`,
      imageUrl: post.images && post.images.length > 0 ? post.images[0] : ''
    };
  },

  /**
   * 微信朋友圈分享配置
   * 功能说明：
   * - 配置分享到朋友圈的内容
   * - 设置分享标题、查询参数和封面图
   * - 支持从朋友圈点击跳转到文章详情
   * 
   * 分享配置：
   * - title: 使用文章标题作为朋友圈显示标题
   * - query: 文章ID查询参数，用于页面跳转
   * - imageUrl: 使用文章首图作为朋友圈封面
   * 
   * @returns {Object} 朋友圈分享配置对象
   */
  onShareTimeline: function() {
    const post = this.data.post;
    return {
      title: post.title,
      query: `id=${post.id}`,
      imageUrl: post.images && post.images.length > 0 ? post.images[0] : ''
    };
  }
});