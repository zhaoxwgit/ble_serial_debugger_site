# LF Bleer — 上架支持站点

为 Flutter 应用 `ble_serial_debugger`（LF Bleer）提供上架所需的公开网页：**关于 / 使用说明 / 隐私政策 / 留言反馈**，中英双语，纯静态 HTML，托管在 GitHub Pages。

本仓库是**独立的网站仓库**，只包含静态站点，不包含 Flutter 源码。原工程的私有 GitLab 远端（`ylw.zhaoxw.cn`）不受影响。

## 目录结构

```
.
├── index.html          首页（应用概览 + 四个入口）
├── about.html          关于应用 / Support URL
├── guide.html          使用说明
├── privacy.html        隐私政策（商店必填，含网站留言说明）
├── message.html        留言反馈（表单 → 开发者邮箱）
├── en/
│   ├── index.html      Home
│   ├── about.html      About
│   ├── guide.html      User Guide
│   ├── privacy.html    Privacy Policy (English)
│   └── message.html    Contact (English)
├── assets/
│   ├── style.css       共享样式（表单、深色模式、响应式）
│   ├── app.js          导航高亮 / 目录滚动 / 复制链接 / 留言提交
│   └── favicon.svg
├── scripts/
│   ├── preview.sh      本地预览（表单必须在 http:// 下才能提交）
│   └── publish.sh      一键创建 GitHub 仓库 + 推送 + 开启 Pages
├── .nojekyll           跳过 Jekyll，直接发布静态文件
└── .gitignore
```

## 商店提交用的 URL 清单

站点已上线：**https://zhaoxwgit.github.io/ble_serial_debugger_site/**

| 用途 | 中文 | English |
| --- | --- | --- |
| 隐私政策 URL（必填） | `https://zhaoxwgit.github.io/ble_serial_debugger_site/privacy.html` | `.../en/privacy.html` |
| 支持 / 关于 URL | `.../about.html` | `.../en/about.html` |
| 使用说明 | `.../guide.html` | `.../en/guide.html` |
| 留言 / 联系 | `.../message.html` | `.../en/message.html` |
| 首页 | `.../index.html` | `.../en/index.html` |

> 仓库名不是 `<owner>.github.io` 时会带子路径，提交商店时**必须带 `/ble_serial_debugger_site/`**，否则 404。

App Store「App Privacy」与 Google Play「Data safety」均可申报为 **「不收集数据 / Data Not Collected」**，依据见 `privacy.html` 第 2、5 节（网站留言表单另行说明于第 12 节，与 App 无关）。

## 本地预览

**用本地服务器打开，不要双击 HTML。** 页面本身双击也能看，但 `file://` 下提交表单会被拦（页面会提示「本页需通过网站地址打开」）。

```bash
cd E:/flutter_app/ble_serial_debugger_site
bash scripts/preview.sh          # 默认 8000，换端口用 PORT=5500 bash scripts/preview.sh
# 打开 http://localhost:8000/message.html
```

脚本就是 `python -m http.server 8000`。

## 部署状态

**已完成。** 仓库 `zhaoxwgit/ble_serial_debugger_site`（public）已推送 `main`，Pages 源为 `main` 分支根目录，站点正常访问。

后续更新只需 `git push`，GitHub Pages 会自动重建（通常 30–60 秒）。

若要重建仓库或换账号，仍可用脚本（需带 `repo` 权限的 PAT，只用于本次 API 调用与推送，不写入任何文件）：

```bash
GITHUB_OWNER=<你的用户名> GITHUB_REPO=ble_serial_debugger_site \
  GITHUB_TOKEN=<PAT> bash scripts/publish.sh
```

## 留言表单（Web3Forms）

`message.html` / `en/message.html` 通过 [Web3Forms](https://web3forms.com) 把留言转发到 `zhaoxwxl@sina.cn`，纯静态可用，不需要服务器、数据库或账号密码。

**为什么从 FormSubmit 换过来**：FormSubmit 要求点邮件里的「Activate Form」按钮才算激活，而新浪邮箱把那颗按钮的 `<a href>` 整个剥掉了（源码里只剩 `<>ACTIVATE FORM</a>`），链接无从还原，激活永远完不成。

**Access Key 已配置**：两个页面的 `name="access_key"` 均为 `5b0c40ad-992b-4c37-b942-0e4ddcf26896`（与 `zhaoxwxl@sina.cn` 绑定）。若需更换收件邮箱，按下面步骤重新取一个 UUID 替换两处即可，**不需要点任何链接**：

1. 打开 https://web3forms.com ，邮箱填目标地址并提交；
2. Access Key 会以**纯文本 UUID**（形如 `a1b2c3d4-1111-2222-3333-444455556666`）发到邮箱——纯文本不会被邮件网关剥离，这正是选它的原因；
3. 替换 `message.html` 与 `en/message.html` 中 `name="access_key"` 的 `value`。

key 无效或未填写时，页面会提示「留言通道尚未配置完成」。

维护要点：

- **改收件邮箱**：key 与邮箱绑定，换邮箱要重新取 key；`assets/app.js` 的 `MAIL_TO` 是给人用的 `mailto:` 兜底，必须保持**真实邮箱**，与 key 无关。
- **防垃圾**：隐藏蜜罐 `botcheck`（勾选即判为机器人），人类看不见。免费额度 250 封/月，垃圾多时可在 Web3Forms 后台开 hCaptcha。
- **字段名即邮件里的标签**：中文站用「称呼 / 类型 / 留言内容」；`email` 字段名不要改，Web3Forms 靠它自动设置回复地址。
- **渐进增强**：有 JS 时 `fetch` 提交 JSON，页内显示成功卡片；无 JS 时原生 POST 到 `api.web3forms.com/submit`，显示其默认结果页。
- **失败兜底不丢内容**：`改用邮件发送` 按钮随输入实时生成 `mailto:`，带上称呼、邮箱、类型、正文，失败后点一下即可续写。请求超时 20 秒。
- **错误区分**：`file://` → 提示需通过网站地址打开；key 无效/未配置（HTTP 400 但返回体含 `access_key` 字样）→ 提示通道尚未配置；其余 → 通用失败。文案在 `data-local` / `data-setup` / `data-fail`。
- **注意**：Web3Forms 会对非浏览器 UA 返回 403（Cloudflare），用 `curl` 测试会误判成 CORS 不通，真机浏览器正常。
- **数据说明**：表单收集称呼（可选）、邮箱（可选）、类型、内容与提交时间，处理方式见 `privacy.html` 第 12 节，提交前需勾选同意。

## 内容依据（务必与实际版本保持一致）

隐私政策与权限说明依据当前源码逐项核对，主要事实：

- `android/app/src/main/AndroidManifest.xml` **未声明 `android.permission.INTERNET`**（release 版本不联网）；`debug` / `profile` 变体保留了 Flutter 模板自带的该权限，仅用于本机热重载，不会随上架版本分发。隐私政策中已如实注明。代码中无任何网络请求、分析 / 广告 / 崩溃上报 SDK。
- Android 12+：`BLUETOOTH_SCAN`（带 `neverForLocation`）、`BLUETOOTH_CONNECT`；Android 11 及以下：蓝牙 + `ACCESS_FINE/COARSE_LOCATION`（`maxSdkVersion=30`），仅为系统扫描要求，应用不调用定位 API。
- iOS：`NSBluetoothAlwaysUsageDescription`、`NSBluetoothPeripheralUsageDescription`、`NSLocationWhenInUseUsageDescription`，应用不使用 Core Location。
- 本地持久化仅 `shared_preferences`：快捷命令按钮、扫描过滤条件。
- 扫描结果、收发日志（最多 500 条）只在内存，退出即消失。

## 发布前需要确认 / 替换的字段

修改后重新提交即可生效：

1. **联系邮箱**：站点内 HTML 共 18 处、`assets/app.js` 2 处 `zhaoxwxl@sina.cn`，来自本地 git 配置，请确认是否为对外支持邮箱（改留言表单时注意 `action`、`data-ajax` 与 JS 三处）。
2. **开发者 / 发布者名称**：站点未写具体主体，请与应用商店开发者账号保持一致；如需可在 `about.html` / `en/about.html` 的「应用信息」中补充。
3. **生效日期与版本**：两版隐私政策顶部均为 `2026-12-03`，应用版本 `1.0.0`；版本升级后同步更新。
4. **应用标识（原工程）**：`android/app/build.gradle.kts` 中 `applicationId` 仍为 `com.example.ble_serial_debugger`，**上架前必须替换为自己的包名**，否则应用商店可能拒绝或出现重名冲突。应用显示名已统一为 `LF Bleer`：Android `android:label`、iOS `CFBundleDisplayName`、`MaterialApp.title` 均已修改。
5. **双语一致性**：修改任一语言的内容时，请同步更新另一语言版本。

## 维护

页面无构建步骤、无外部依赖、无 CDN；改完 HTML/CSS 直接 `git commit && git push`，GitHub Pages 会在约一分钟内更新。`.nojekyll` 确保下划线目录等不会被 Jekyll 忽略。
