# 自动化项目 HTML 阅读文件

本目录用于维护三个自动化项目的阅读版 HTML 输出：

- 邮箱自动化阅读日报：汇总 `liurk2001@163.com` 和 `liurk2001@qq.com` 的重要邮件。
- 新闻自动化阅读简报：抓取文化、旅行、古琴、民宿和地方生活资讯；新闻内容不得包含党建、党务、党课、支部、主题教育、红色阵地等相关项目或活动。
- 小程序运营自动化周报：汇总课程、民宿、游学、文章、咨询和订单状态。

## 生成方式

在 `qinlife-miniapp/` 目录运行：

```bash
npm run automation:html
```

也可以直接运行：

```bash
node scripts/generate-automation-html.mjs
```

如果当前终端没有全局 Node.js，可以使用本机 Codex 自带的 Node：

```bash
/Users/lengyue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node scripts/generate-automation-html.mjs
```

生成后的文件位于：

```text
/Users/lengyue/Desktop/自动化/index.html
/Users/lengyue/Desktop/自动化/email-reading-digest/index.html
/Users/lengyue/Desktop/自动化/news-reading-brief/index.html
/Users/lengyue/Desktop/自动化/miniapp-ops-report/index.html
/Users/lengyue/Desktop/自动化/归档/YYYY-MM-DD/index.html
```

直接用浏览器打开 `/Users/lengyue/Desktop/自动化/index.html` 即可阅读总览。脚本也会在桌面生成 `自动化项目总览.webloc` 快捷方式。

## 邮箱安全

脚本只记录邮箱地址，不保存邮箱密码、授权码或 cookie。后续接入真实邮箱时，应把授权码放在 `.env`、系统钥匙串或自动化平台的密钥管理中。
