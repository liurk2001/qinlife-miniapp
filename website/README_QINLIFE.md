# 宣传网站子项目

该目录是“大理和合琴馆”宣传网站，已并入微信小程序主项目，后续与后端、管理后台一并维护。

- 静态入口：`index.html`
- 样式：`styles.css`
- 脚本：`script.js`
- 图片与视频：`assets/`

后台内容管理第一版对应资源：

- `website-pages`：宣传页各页文案和主图
- `website-media`：图片/视频展示资源
- `website-contacts`：联系人、电话、二维码、地址

当前静态 HTML 仍可直接打开；下一步可把页面读取 `/api/v1/website-display`，实现完全后台驱动。
