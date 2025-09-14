// pages/apitest/apitest.js
const api = require('../../utils/api');
const dataService = require('../../utils/apiService');

Page({
  data: {
    result: '点击按钮测试API'
  },

  onLoad() {
    console.log('API测试页面加载');
  },

  // 测试登录
  async testLogin() {
    try {
      this.setData({ result: '正在测试登录...' });
      const result = await api.request({
        url: '/login',
        method: 'POST',
        data: {
          username: 'admin',
          password: '123456'
        }
      });
      console.log('登录结果:', result);
      this.setData({
        result: '登录成功:\n' + JSON.stringify(result, null, 2)
      });
    } catch (error) {
      console.error('登录错误:', error);
      this.setData({
        result: '登录错误: ' + error.message
      });
    }
  },

  // 测试获取日记列表
  async testGetDiaries() {
    try {
      this.setData({ result: '正在获取日记列表...' });
      const result = await dataService.getDiaryList({
        year: 2025,
        month: 9
      });
      console.log('日记列表结果:', result);
      this.setData({
        result: '日记列表:\n' + JSON.stringify(result, null, 2)
      });
    } catch (error) {
      console.error('获取日记列表错误:', error);
      this.setData({
        result: '获取日记列表错误: ' + error.message
      });
    }
  },

  // 测试直接API调用
  async testDirectApi() {
    try {
      this.setData({ result: '正在直接调用API...' });
      const result = await api.request({
        url: '/diary',
        method: 'GET',
        data: {
          year: 2025,
          month: 9
        }
      });
      console.log('直接API调用结果:', result);
      this.setData({
        result: '直接API调用结果:\n' + JSON.stringify(result, null, 2)
      });
    } catch (error) {
      console.error('直接API调用错误:', error);
      this.setData({
        result: '直接API调用错误: ' + error.message
      });
    }
  }
});