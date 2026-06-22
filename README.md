# 反意义博物馆 · Postmodern Editable Admin Site

一个适合部署到 Netlify 的后现代抽象可编辑网站。

它包含两套编辑系统：

1. `/admin/`：你自己的 Decap CMS 后台，用于编辑正式内容。
2. 前台 `EDIT / SAVE / PUBLISH FRAGMENT`：访问者或你自己在网页上即时共创内容。

## 核心功能

- 后现代抽象首页。
- Manifesto 宣言区。
- Fragments 公共碎片墙。
- Rooms 四个思维房间。
- 前台文字可编辑。
- 访客投稿。
- Netlify Functions API。
- Netlify Blobs 公共保存。
- Decap CMS 后台。
- GitHub + Netlify 自动部署。
- 三种视觉主题：纸张拼贴、黑色剧场、糖果赛博。

## 快速部署

完整教程见：

```text
DEPLOY_GUIDE.md
```

最简流程：

```text
1. 解压本项目
2. 上传全部文件到 GitHub 仓库
3. Netlify Import from GitHub
4. Build command: npm run build
5. Publish directory: .
6. Functions directory: netlify/functions
7. 开启 Identity 和 Git Gateway
8. 访问 /admin/ 编辑正式内容
```

## 文件结构

```text
.
├── index.html
├── styles.css
├── app.js
├── package.json
├── netlify.toml
├── README.md
├── DEPLOY_GUIDE.md
├── .gitignore
├── admin/
│   ├── index.html
│   └── config.yml
├── content/
│   ├── site.json
│   └── posts/
├── assets/
│   └── uploads/
└── netlify/
    └── functions/
        ├── _helpers.js
        ├── state.js
        └── fragments.js
```

## 日常修改入口

| 你想改什么 | 去哪里改 |
|---|---|
| 正式内容 | `/admin/` 或 `content/site.json` |
| 文章 / 文本档案 | `/admin/` 或 `content/posts/` |
| 页面结构 | `index.html` |
| 视觉风格 | `styles.css` |
| 前台交互 | `app.js` |
| 公共保存接口 | `netlify/functions/` |
| Netlify 部署设置 | `netlify.toml` |

## 本地运行

```bash
npm install
npm run dev
```

如果只看静态页面，也可以直接打开 `index.html`，但 Functions、Blobs 和 CMS 保存不会完整工作。

## 安全提醒

默认公开编辑存在被乱写、刷屏、投稿垃圾内容的风险。正式使用建议在 Netlify 环境变量里添加：

```text
PUBLIC_EDIT_CODE=你自己的编辑码
```

不要把密码、Token、密钥写进 GitHub 代码。
