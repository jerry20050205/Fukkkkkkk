# GitHub + Netlify 完整部署教程

这是 GitHub 上传版完整项目。请不要只上传 zip 文件，要上传解压后的全部文件和文件夹。

## 1. 文件结构必须长这样

仓库根目录应该直接看到：

```text
index.html
styles.css
app.js
package.json
netlify.toml
README.md
DEPLOY_GUIDE.md
admin/
content/
assets/
netlify/
```

不要变成：

```text
postmodern-github-complete/index.html
```

也就是说，`index.html` 必须在仓库最外层。

## 2. GitHub 网页端上传

1. 进入 GitHub。
2. New repository。
3. 仓库名可以填：`postmodern-editable-site`。
4. 建议先设为 Private。
5. Create repository。
6. 点 `uploading an existing file` 或 `Add file -> Upload files`。
7. 把本项目解压后的全部内容拖进去。
8. Commit message 写：`Initial postmodern editable site`。
9. 点击 `Commit changes`。

## 3. Netlify 连接 GitHub

1. 打开 Netlify。
2. Add new site。
3. Import an existing project。
4. 选择 GitHub。
5. 选择刚才的仓库。
6. 构建设置：

```text
Build command: npm run build
Publish directory: .
Functions directory: netlify/functions
```

这些配置也已经写在 `netlify.toml` 里，一般会自动识别。

## 4. 开启 Decap CMS 后台

后台入口：

```text
https://你的站点.netlify.app/admin/
```

为了让后台能保存内容，需要在 Netlify 开启：

```text
Site configuration -> Identity -> Enable Identity
Site configuration -> Identity -> Services -> Enable Git Gateway
```

然后邀请你自己的邮箱作为用户。登录 `/admin/` 后可以编辑 `content/site.json` 和 `content/posts/`。

## 5. 前台公共编辑

首页右上角：

```text
EDIT   RND   SAVE   PANIC
```

- `EDIT`：页面文字进入可编辑状态。
- `SAVE`：把当前页面状态保存到 Netlify Blobs。
- `RND`：随机切换主题。
- `PANIC`：清空本机缓存并恢复远程/默认状态。

访客也可以在页面底部投稿碎片。投稿内容会通过 Netlify Functions 写入 Netlify Blobs。

## 6. 设置编辑码

如果你不想让所有人都能保存公共改动，在 Netlify 环境变量里加：

```text
PUBLIC_EDIT_CODE=你自己的密码
```

建议：

- 首页主体内容保存需要编辑码。
- 访客投稿可以后续改成开放或审核模式。

## 7. 每次如何更新网站

### 改正式内容

用 `/admin/` 后台编辑。保存后会写入 GitHub 并触发 Netlify 重新部署。

### 改视觉风格

修改：

```text
styles.css
```

### 改页面结构

修改：

```text
index.html
```

### 改交互功能

修改：

```text
app.js
netlify/functions/state.js
netlify/functions/fragments.js
```

### 最省额度的方式

不要改一句提交一次。先本地或 GitHub 一次性改完一批，再 commit 一次。

## 8. 测试清单

部署后按顺序测试：

1. 打开首页。
2. 点击 `RND` 看主题是否变化。
3. 点击 `EDIT`，修改一句标题。
4. 点击 `SAVE`。
5. 刷新页面，看修改是否还在。
6. 换浏览器或手机打开，看修改是否同步。
7. 投稿一条 fragment。
8. 刷新并换设备查看是否同步。
9. 打开 `/admin/`，测试后台登录和保存。

## 9. 常见问题

### `/admin/` 能打开但不能保存

通常是 Netlify Identity 或 Git Gateway 没开，或者站点没有从 GitHub 导入。

### 首页 SAVE 后别人看不到

通常是 Netlify Functions / Blobs 没生效，或者你只是 Netlify Drop 部署。

### 修改后网站没更新

去 Netlify 的 Deploys 页面查看最新部署是否成功。

### 页面变乱

先检查是否误改了 `styles.css` 或 `index.html`。Netlify 可以回滚到之前部署版本。
