# 样式系统 - 汝青·雅调主题

本目录包含了完整的样式系统，基于「汝青·雅调」配色方案，符合 WCAG 2.1 AA 可访问性标准。

## 📁 文件结构

```
styles/
├── variables.wxss    # 统一变量定义（颜色、尺寸、组件token等）
├── base.wxss         # 基础样式和通用工具类
├── examples.wxss     # 使用示例（可选引入）
└── README.md         # 本说明文档
```

## 🎨 核心特性

### ✅ 统一变量系统
- 所有颜色、尺寸、动画等设计token统一管理
- 支持浅色/深色主题自动切换
- 语义化命名，易于理解和维护

### ✅ 可访问性优先
- 文本对比度符合 WCAG 2.1 AA 标准（≥4.5:1）
- 支持 `prefers-reduced-motion` 减少动画
- 增强的焦点状态和键盘导航
- 屏幕阅读器友好的 `.sr-only` 工具类

### ✅ 移动端优化
- 最小触摸目标 44px（88rpx）
- 适配小程序 rpx 单位
- 响应式设计支持

## 🚀 快速开始

### 1. 引入样式文件

在你的页面样式文件中引入：

```css
/* 引入变量系统 */
@import "../../styles/variables.wxss";

/* 可选：引入基础样式 */
@import "../../styles/base.wxss";
```

### 2. 使用变量

```css
/* ✅ 推荐：使用语义化变量 */
.my-button {
  background: var(--primary);
  color: var(--text);
  border-radius: var(--button-border-radius);
  min-height: var(--button-height-md);
}

/* ❌ 避免：硬编码颜色值 */
.bad-button {
  background: #A4C6C3;  /* 不推荐 */
  color: #243447;       /* 不推荐 */
}
```

## 🎯 主要变量分类

### 颜色变量

```css
/* 主色系 */
--primary: #A4C6C3;        /* 主色-天青 */
--primary-warm: #9AB8A7;   /* 温润天青（hover状态） */
--primary-light: #B0D5D0;  /* 明亮天青（浅色背景） */
--primary-dark: #8FB3B0;   /* 深天青 */

/* 辅助色系 */
--secondary: #DDEFEF;      /* 浅雾 */
--accent: #FF7A5A;         /* 珊瑚强调色 */
--accent-dark: #BA5941;    /* 深珊瑚（白字可用） */
--complement: #5B393C;     /* 深酒红 */

/* 文本颜色 */
--text: #243447;           /* 主文本（对比度11.83） */
--text-secondary: #66727C; /* 次要文本（对比度4.6） */
--text-muted: rgba(36, 52, 71, 0.6);   /* 60%透明度 */
--text-subtle: rgba(36, 52, 71, 0.4);  /* 40%透明度 */

/* 背景色 */
--bg: #F7F7F7;             /* 主背景 */
--bg-primary: #ffffff;     /* 卡片背景 */
--bg-secondary: #DDEFEF;   /* 次要背景 */
```

### 尺寸变量

```css
/* 间距 */
--spacing-xs: 8rpx;
--spacing-sm: 16rpx;
--spacing-md: 24rpx;
--spacing-lg: 32rpx;
--spacing-xl: 48rpx;

/* 圆角 */
--border-radius-sm: 8rpx;
--border-radius-md: 12rpx;
--border-radius-lg: 16rpx;

/* 字体大小 */
--font-size-sm: 24rpx;
--font-size-md: 28rpx;
--font-size-lg: 32rpx;
```

### 组件 Token

```css
/* 按钮 */
--button-height-sm: 64rpx;
--button-height-md: 80rpx;
--button-height-lg: 96rpx;
--button-border-radius: var(--border-radius-md);

/* 输入框 */
--input-height: 80rpx;
--input-border-radius: var(--border-radius-sm);
--input-focus-border-color: var(--primary);

/* 卡片 */
--card-padding: var(--spacing-lg);
--card-border-radius: var(--border-radius-lg);
--card-shadow: var(--shadow-sm);
```

## 📱 深色主题支持

系统自动检测用户的主题偏好：

```css
@media (prefers-color-scheme: dark) {
  page {
    --primary: #C4E6E3;      /* 主色亮度+20% */
    --bg: #0F1720;           /* 深色背景 */
    --text: #E6EEF3;         /* 亮色文本 */
    /* ... 其他深色主题变量 */
  }
}
```

## 🎨 按钮样式指南

### 主要按钮
```css
.btn-primary {
  background: var(--primary);
  color: var(--text);
  /* 对比度: 4.94 ✓ */
}
```

### CTA按钮（推荐方案）
```css
.btn-cta {
  background: var(--accent);  /* #FF7A5A */
  color: var(--text);         /* #243447，对比度4.94 ✓ */
  font-weight: var(--font-weight-semibold);
}
```

### 次要按钮
```css
.btn-secondary {
  background: var(--bg-secondary);
  color: var(--text);
  border: 2rpx solid var(--border);
}
```

## ♿ 可访问性最佳实践

### 1. 颜色对比度
- 主文本：对比度 11.83（优秀）
- 次要文本：对比度 4.6（达标）
- CTA按钮：对比度 4.94（达标）

### 2. 焦点状态
```css
/* 注意：小程序不支持通用选择器，需要在具体组件中应用 */
.button:focus,
.input:focus {
  outline: 4rpx solid var(--primary-20);
  outline-offset: 2rpx;
}
```

### 3. 减少动画
```css
@media (prefers-reduced-motion: reduce) {
  .animated-element {
    animation: none;
    transition: none;
  }
}
```

### 4. 屏幕阅读器
```css
.sr-only {
  position: absolute !important;
  width: 1rpx !important;
  height: 1rpx !important;
  /* ... 其他隐藏属性 */
}
```

## 🔧 开发建议

### ✅ 推荐做法
1. 始终使用变量而非硬编码值
2. 优先使用语义化变量名
3. 遵循最小触摸目标 44px
4. 测试深色主题兼容性
5. 验证颜色对比度
6. 使用 `.active` 类替代 `:hover` 实现交互效果

### ❌ 避免做法
1. 硬编码颜色值
2. 重复定义相同变量
3. 忽略可访问性要求
4. 不考虑深色主题
5. 使用过小的触摸目标
6. 使用小程序不支持的CSS语法

### 🚫 小程序WXSS限制

小程序的WXSS不支持以下CSS特性：

```css
/* ❌ 不支持的选择器 */
* { }                    /* 通用选择器 */
::before, ::after        /* 伪元素 */
:hover, :active         /* 鼠标交互伪类 */
:nth-child()            /* 结构伪类 */
:not()                  /* 否定伪类 */

/* ✅ 替代方案 */
.element.active { }     /* 使用类名模拟hover */
.extra-element { }      /* 使用额外元素替代伪元素 */
```

## 📚 参考资源

- [配色方案文档](../docs/配色方案.md)
- [WCAG 2.1 可访问性指南](https://www.w3.org/WAI/WCAG21/quickref/)
- [小程序样式指南](https://developers.weixin.qq.com/miniprogram/dev/framework/view/wxss.html)

## 🎯 更新日志

### v1.0.0 (当前版本)
- ✅ 统一变量系统
- ✅ 符合 WCAG 2.1 AA 标准
- ✅ 深色主题支持
- ✅ 可访问性增强
- ✅ 移动端优化
- ✅ 完整的使用示例

---

**💡 提示**：如有疑问或建议，请参考 `examples.wxss` 文件中的具体使用示例。