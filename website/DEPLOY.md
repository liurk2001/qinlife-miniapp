# 和合琴馆网站发布说明

本网站已按 Netlify 静态网站和 Netlify Forms 规范配置，可直接发布整个项目目录。

## 发布后设置

1. 在 Netlify 中创建或关联项目，并将发布目录设为项目根目录 `.`。
2. 在项目的 Forms 页面确认表单检测已启用。
3. 确认以下两个表单已被识别：
   - `qin-stay-enquiry`：琴宿预约
   - `guqin-course-enquiry`：古琴课程咨询
4. 在 `Project configuration > Notifications` 中添加表单提交邮件通知，接收邮箱填写 `liurk2001@qq.com`。
5. 使用发布后的正式网址分别提交一次测试信息，在 Forms 的 Submissions 页面确认数据已入库，同时确认通知邮箱收到提醒。

## 数据说明

- 两类表单数据独立保存。
- 表单启用了 Netlify 垃圾信息过滤和隐藏蜜罐字段。
- 用户必须同意信息仅用于本次咨询后才能提交。
- 本地 `file://` 预览不能完成真实提交，必须在 Netlify 发布地址上测试。
