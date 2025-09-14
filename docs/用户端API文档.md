# 解忧百宝箱 - 用户端API文档

## 概述

本文档定义了解忧百宝箱小程序用户端的API接口规范，包括请求格式、响应格式、错误处理等。

## 基础信息

- **Base URL**: `https://your-api-domain.com/api`
- **Content-Type**: `application/json`
- **字符编码**: `UTF-8`

## 通用响应格式

### 成功响应
```json
{
  "code": "SUCCESS",
  "message": "操作成功",
  "data": {}
}
```

### 错误响应
```json
{
  "code": "ERROR_CODE",
  "message": "错误描述",
  "data": null
}
```

## 通用错误码

| 错误码 | 描述 | HTTP状态码 |
|--------|------|------------|
| SUCCESS | 操作成功 | 200 |
| INVALID_PARAMS | 参数错误 | 400 |
| UNAUTHORIZED | 未授权 | 401 |
| FORBIDDEN | 禁止访问 | 403 |
| NOT_FOUND | 资源不存在 | 404 |
| SERVER_ERROR | 服务器内部错误 | 500 |
| NETWORK_ERROR | 网络错误 | - |

---

# 用户认证模块

## 1. 微信登录

### 接口信息
- **URL**: `/login`
- **Method**: `POST`
- **描述**: 使用微信授权码进行登录

### 请求参数
```json
{
  "code": "微信授权码",
  "userInfo": {
    "nickname": "用户昵称",
    "avatarUrl": "用户头像URL"
  }
}
```

### 参数说明
| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| code | string | ✓ | 微信授权码，通过wx.login()获取 |
| userInfo | object | ✓ | 用户信息对象 |
| userInfo.nickname | string | ✓ | 用户昵称，最大50字符 |
| userInfo.avatarUrl | string | ✓ | 用户头像URL，最大255字符 |

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "登录成功",
  "data": {
    "token": "JWT令牌",
    "user": {
      "user_id": 123456,
      "openid": "微信唯一标识",
      "nickname": "用户昵称",
      "avatar_url": "用户头像URL",
      "score": 85,
      "status": "active",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  }
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| INVALID_CODE | 微信授权码无效 |
| USER_BLOCKED | 用户已被封禁 |
| SERVER_ERROR | 服务器繁忙 |

---

## 2. 获取用户信息

### 接口信息
- **URL**: `/info`
- **Method**: `GET`
- **描述**: 获取当前登录用户的详细信息
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "获取成功",
  "data": {
    "user_id": 123456,
    "openid": "微信唯一标识",
    "nickname": "用户昵称",
    "avatar_url": "用户头像URL",
    "score": 85,
    "status": "active",
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| UNAUTHORIZED | Token无效或已过期 |
| USER_NOT_FOUND | 用户不存在 |
| USER_BLOCKED | 用户已被封禁 |

---

## 3. 更新用户信息

### 接口信息
- **URL**: `/info`
- **Method**: `PUT`
- **描述**: 更新用户个人信息
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 请求参数
```json
{
  "nickname": "新昵称",
  "avatar_url": "新头像URL"
}
```

### 参数说明
| 参数 | 类型 | 必填 | 描述 |
|------|------|------|------|
| nickname | string | ✗ | 用户昵称，最大50字符 |
| avatar_url | string | ✗ | 用户头像URL，最大255字符 |

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "更新成功",
  "data": {
    "user_id": 123456,
    "openid": "微信唯一标识",
    "nickname": "新昵称",
    "avatar_url": "新头像URL",
    "score": 85,
    "status": "active",
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T12:00:00Z"
  }
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| UNAUTHORIZED | Token无效或已过期 |
| INVALID_PARAMS | 参数格式错误 |
| NICKNAME_TOO_LONG | 昵称超过50字符限制 |
| INVALID_AVATAR_URL | 头像URL格式错误 |

---

## 4. 刷新Token

### 接口信息
- **URL**: `/refresh`
- **Method**: `POST`
- **描述**: 刷新用户的访问令牌
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "刷新成功",
  "data": {
    "token": "新的JWT令牌",
    "expires_in": 7200
  }
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| UNAUTHORIZED | Token无效或已过期 |
| TOKEN_EXPIRED | Token已过期，需要重新登录 |

---

## 5. 登出

### 接口信息
- **URL**: `/logout`
- **Method**: `POST`
- **描述**: 用户登出，使当前Token失效
- **认证**: 需要Bearer Token

### 请求头
```
Authorization: Bearer {token}
```

### 响应数据
```json
{
  "code": "SUCCESS",
  "message": "登出成功",
  "data": null
}
```

### 错误码
| 错误码 | 描述 |
|--------|------|
| UNAUTHORIZED | Token无效或已过期 |

---


## 认证说明

### Token使用
1. 登录成功后，服务器返回JWT Token
2. 后续请求需在请求头中携带Token：`Authorization: Bearer {token}`
3. Token有效期为7天，过期后需要重新登录或刷新Token
4. 登出后Token立即失效

### 安全建议
1. Token应安全存储在小程序的本地存储中
2. 定期检查Token有效性
3. 在Token即将过期时主动刷新
4. 用户主动登出时清除本地Token

---

*本文档将根据业务需求持续更新和完善。*