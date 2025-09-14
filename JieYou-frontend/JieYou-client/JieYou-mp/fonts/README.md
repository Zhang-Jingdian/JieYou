# 江城圆体字体说明

## 重要提醒
**微信小程序不支持本地字体文件！** 本项目已改用 `wx.loadFontFace` API 来加载字体。

## 字体加载方案

### 方案1：网络字体（推荐）
1. 将字体文件上传到支持 CORS 的服务器
2. 服务器需要配置 `Access-Control-Allow-Origin: https://servicewechat.com`
3. 在 `app.js` 的 `loadCustomFonts` 方法中配置网络字体URL

**服务器配置示例：**
- 腾讯云COS：在跨域访问CORS规则中添加 `https://servicewechat.com`
- 阿里云OSS：配置跨域规则允许微信小程序域名
- 自建服务器：设置响应头 `Access-Control-Allow-Origin`

### 方案2：Base64编码
1. 使用工具将字体转换为Base64编码（如 https://transfonter.org/）
2. 注意：只保留Base64部分，删除其他兼容性代码
3. 适合小字体文件，大文件会影响性能

## 使用步骤

1. **准备字体文件**
   - 获取江城圆体字体文件（需购买授权）
   - 推荐格式：TTF（兼容性最好）

2. **选择加载方案**
   - 网络字体：上传到服务器并配置CORS
   - Base64：转换字体文件为Base64编码

3. **配置代码**
   - 编辑 `app.js` 中的 `loadCustomFonts` 方法
   - 取消注释对应的方案代码
   - 替换URL或Base64字符串

4. **测试效果**
   - 重新编译小程序
   - 在真机上测试字体显示效果

## 代码示例

### 网络字体示例
```javascript
wx.loadFontFace({
  family: 'JiangchengYuanti',
  source: 'url("https://your-server.com/fonts/jiangcheng-yuanti.ttf")',
  global: true,
  success: (res) => {
    console.log('字体加载成功', res)
  },
  fail: (err) => {
    console.error('字体加载失败', err)
  }
})
```

### Base64字体示例
```javascript
wx.loadFontFace({
  family: 'JiangchengYuanti',
  source: 'url("data:font/truetype;charset=utf-8;base64,YOUR_BASE64_STRING")',
  global: true
})
```

## 常见问题

**Q: 开发工具显示正常，真机不显示？**
A: 检查服务器CORS配置，确保允许 `https://servicewechat.com` 访问

**Q: 报错 ERR_CACHE_MISS？**
A: 字体文件过大或网络问题，尝试压缩字体或使用CDN

**Q: Base64方案不生效？**
A: 确保只保留Base64编码部分，删除其他浏览器兼容代码

## 替代字体
如果无法使用江城圆体，推荐以下免费字体：
- 思源黑体 (Source Han Sans)
- 阿里巴巴普惠体  
- 站酷字体系列
- 字体天下免费字体

## 版权说明
请确保遵守字体的版权协议，商业使用需获得相应授权。