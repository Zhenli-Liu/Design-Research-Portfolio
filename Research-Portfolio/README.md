# 前瞻 Design Research

一个可公开浏览、可由白名单成员登录维护的设计研究作品集。

- 公开首页：团队定位、成员、成果节选、共享技能
- 四个成果详情页：研究成果摘要、共创角色、协作方、研究方法概览
- 成员后台：登录后直接编辑案例文字、替换封面、上传或替换技能包
- 持久化：Neon Postgres 保存内容、成员、会话和审计记录；Vercel Blob 保存图片与技能文件
- 自有登录：不依赖 ChatGPT；邮箱白名单与统一临时密码由网站服务端校验

## 1. 上传到 GitHub

1. 解压源码包。
2. 在 GitHub 新建一个空仓库。
3. 将本目录内的全部文件上传到仓库根目录并提交。

如果使用 Git 命令行：

```bash
git init
git add .
git commit -m "Initial Design Research portfolio"
git branch -M main
git remote add origin <你的 GitHub 仓库地址>
git push -u origin main
```

## 2. 在 Vercel 创建项目

1. 在 Vercel 选择 Add New → Project。
2. 导入刚才的 GitHub 仓库。
3. Framework Preset 保持 Next.js，其他构建设置使用默认值。
4. 暂时不要点击最终发布，先完成数据库、文件存储与密码配置。

## 3. 连接持久化服务

### Neon Postgres

在 Vercel 项目的 Storage 或 Marketplace 中添加 Neon，并将数据库连接到当前项目。连接后确认项目环境变量中存在 `DATABASE_URL`。

网站第一次收到访问请求时会自动创建表，并写入四个初始案例、共享技能与成员白名单。完整表结构也保存在 `database/schema.sql` 中。

### Vercel Blob

在项目 Storage 中创建 Blob store：

- Access 选择 Public，因为案例封面和公开技能包需要直接展示或下载。
- 连接到当前项目。
- 确认环境变量中存在 `BLOB_READ_WRITE_TOKEN`。

后台上传经过成员权限、文件类型和大小检查。图片支持 PNG、JPG、WebP、GIF；技能支持 `.md` 或包含 `SKILL.md` 的 `.zip`。Vercel 函数存在请求体限制，因此当前单文件上限为 4 MB，Markdown 上限为 1 MB。

## 4. 设置统一临时密码

不要把明文密码提交到 GitHub。请在本地生成不可逆哈希：

```bash
pnpm install
pnpm auth:hash -- <你的统一临时密码>
```

复制命令输出，在 Vercel → Project Settings → Environment Variables 中新增：

```text
APP_PASSWORD_HASH=<复制的完整哈希>
```

将其应用到 Production、Preview 和 Development。密码修改后需要重新部署，旧的 8 小时会话会在到期前继续有效；如需立即全员退出，可在 Neon 中清空 `member_sessions` 表。

> 统一密码适合团队原型阶段，但不能证明登录者就是邮箱本人。对外长期使用时，建议升级为每人独立密码或邮箱验证码登录。

## 5. 维护邮箱白名单

白名单位于 `config/member-whitelist.ts`。编辑后提交到 GitHub，Vercel 会自动重新部署并同步到数据库。`config/member-whitelist.template.csv` 保留了便于团队填写和确认的表格模板，但网站实际读取的是 TypeScript 文件。

当前角色：

- Owner：案例编辑、图片替换、技能上传
- Editor：案例编辑、图片替换、技能上传
- Viewer：可登录查看成员身份，但没有写入权限

把 `status` 改为 `disabled` 可停用成员。权限字段可以独立开关，无需新增角色。

## 6. 发布与验证

完成三个环境变量后，在 Vercel 发起部署。首次打开首页时初始化数据库；随后验证：

1. 匿名访客可查看首页、案例与技能，但看不到编辑控件。
2. 白名单邮箱与统一密码可登录。
3. Viewer 无法调用编辑和上传操作。
4. Owner 或 Editor 修改案例标题、摘要或封面后，首页成果目录同步更新。
5. `.md` 和包含 `SKILL.md` 的 `.zip` 可以上传、预览与下载。

## 本地开发

将 `.env.example` 复制为 `.env.local`，填写从 Vercel/Neon 获取的三个值：

```bash
pnpm install
pnpm dev
```

质量检查：

```bash
pnpm test
pnpm lint
pnpm build
```
