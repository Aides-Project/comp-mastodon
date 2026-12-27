# Aides 的 Mastodon 组件

[English](README.md)

## 概述 {#overview}

查看 Mastodon 首页动态，管理私人收藏，发布前核对帖文。每个领域单独选择实例和账户。仅整理自写内容时，无需开放发布权限。

## 功能 {#features}

- 分页查看[首页动态](https://docs.joinmastodon.org/methods/timelines/#home)或[本人收藏](https://docs.joinmastodon.org/methods/bookmarks/)。两份列表分别翻页，各自最多十页，每页最多二十条。工作区主机只筛选当前页的作者和可见正文。没有结果时可先清空筛选条件。部分结果可能漏掉帖子。
- 查看作者、可见范围、内容警告和原帖链接。主动打开原帖后才显示敏感或带警告的正文。已被过滤或已删除的帖子不显示。不自动加载外部媒体。打开已验证的本站链接前须确认目标，其他链接仅显示为文字。
- 加入或移除私人收藏前核对帖子的新版本。帖子有变动时重新查看。回执丢失时，先核实当前收藏状态。
- 发帖预览会列出账户、语言、内容警告、提及对象、受众、字数和实例规则。批准前再读一遍正文，逐个核对提及对象。更改草稿、实例、账户、权限或规则后都须重新预览。

当前领域和账号可在本机保存一份自写草稿，在面板中恢复或删除。恢复只会填入内容，仍需重新预览并确认发送。若钥匙串已锁定，请解锁并在离开页面前核实草稿。草稿不会同步到其他设备。

在「编辑小组件」中选择小、中、大三种尺寸。小号预览显示示例收藏检查时间，中号和大号还显示示例草稿数。预览可离线使用，不读取账号或草稿。新添加的小组件默认为中号。

在 Mastodon 页面所在的领域添加 **Mastodon 收藏与草稿**，选用同一连接。打开页面，选择「收藏」进行刷新。小组件会在当前会话中显示本机最近一次检查的结果和本地时间，最长保留 24 小时。修改收藏后，请返回页面重新查看。若显示未授权，请核对收藏读取权限及所选账号。

在编辑器中保存自己的草稿。小组件只统计该账号和页面在本机保存的一份草稿。若暂时无法获取数量，请勿据此判断草稿是否存在。可在同一设备上打开编辑器恢复草稿。小组件不会加载帖子、显示草稿正文或发送内容。

## 开始使用 {#getting-started}

1. 在 Aides 账户设置中选择 Mastodon。填写公开实例的小写 HTTPS 根地址，例如 `https://posts.example.org`，将示例域名换成你的实际实例。不要带末尾斜线、端口、路径或凭据。不支持私网地址和 IP 地址。
2. 按需选择权限。只看首页动态时选身份验证和时间线读取即可。在系统浏览器核对站点和账户，在发起登录的设备上完成授权。不要把凭据粘贴到对话或组件。
3. 在领域中启用 Mastodon 并选择连接。核对实例和数字账户 ID，例如 `mastodon.posts.example.org.101`。打开「在此领域使用该 Mastodon 账户」，勾选原生展示和所需操作，保存后打开页面读取动态。其他账户须分别连接。
4. 需要发帖时先开放发布权限，再重新预览。语言使用 `zh` 或 `en` 等两位小写代码。内容警告限一行，不能包含提及。正文最多提及 32 个明确的账户，去掉邮箱地址和容易混淆的 @ 符号。估算字数会计入完整账户名、内容警告和每条链接至少占用的站点字数，接近上限时可能需要删减。
5. 核对发布权、引用许可、链接和实例规则。使用 AI 辅助创作时选择相应选项，并在正文中单独写出 `#AI`。[mastodon.social 和 mastodon.online](https://help.joinmastodon.org/article/12-community-standards) 要求披露生成式 AI 内容，禁止主要或仅发布此类内容的账户。其他实例按各自规则执行。
6. 仅批准你确认无误的原稿。预览最长有效五分钟，主机重启后失效。拒绝或过期后从头核对。成功提交后查看帖子 ID、链接和回读状态。若结果未知，先核对回执和原站的本人主页，**不要重发**。[服务端去重窗口](https://docs.joinmastodon.org/methods/statuses/#create)最长一小时，超过时限也不能判断上一次提交失败。

## 示例 {#examples}

选中允许交给当前模型的本人本地原创文字，输入“把这段自写文字拟成仅关注者可见的帖文”。在聊天中核对草稿。技能无法访问 Mastodon 或保存草稿。如需继续，请亲自将正文复制到原生编辑器，保留独立的 `#AI`，选择 AI 辅助（`assisted`）及仅关注者可见（`private`），核对提及列表为空。被提及的账号即使没有关注你也可能看到帖文。

用自写原句「新的花园地图画好了」拟一条仅关注者可见的帖文。选 `private`，不要提及任何人，并在预览中核实提及列表为空。被提及的非关注者也可能收到通知。`direct` 仅供明确提及的账户查看，没有端到端加密。`public` 和 `unlisted` 都属于公开发布，后者仍可通过个人主页和链接访问。

可以读收藏却无法打开原帖时，请检查时间线读取权限。原帖也可能已删除或不再对当前账户可见。离线时先重连，限流时按提示等待。权限有变时重新验证账户，在领域内重新选择。

## 使用条件 {#requirements}

使用 Aides 0.8.6 或之后版本。工作区主机和客户端都要支持 presentation 4、已审核的 Mastodon 适配器、service v1、ecosystemServices v2 和 serviceGroups v1。小组件预览还需要双方支持 widgetPresentation v1。未签名的本地包可用于界面和安装测试，登录必须使用获准的官方包。

需要兼容 Mastodon 4.3 及以上版本的实例和本人账户。实例须支持[应用注册](https://docs.joinmastodon.org/methods/apps/)和 [OAuth 发现与 PKCE S256](https://docs.joinmastodon.org/methods/oauth/)。Aides 在为当前连接注册应用前，先核验实例域名与同源端点。若无法发现服务、缺少所选权限或禁止注册，请联系实例管理员。账户资格、费用、用量限制及发布规则均以实例要求为准。

## 权限 {#permissions}

| 授权范围 | 用途 |
| --- | --- |
| `profile` | 每次请求核实本人身份，并支持预览。预览只向实例查询配置，不把草稿提交给实例。 |
| `read:statuses` | 读取首页动态和原帖，也可在发帖后回读核验。 |
| `read:bookmarks` | 读取本人的私人收藏列表。 |
| `write:bookmarks` | 经确认后加入或移除收藏，还需 `read:statuses` 复核原帖。 |
| `write:statuses` | 立即发布已批准的帖文。未授权读取时回读显示 `notAuthorized`，无法回读时可显示 `unavailable`，仅 `verified` 表示回读内容一致。 |

工作区主机按实例保管凭据并处理原生界面请求。只有发布才会把草稿发给实例。回执可保留提交标识，以及成功后本人的帖子 ID 和已核实的链接。连接器不授权模型处理、建立索引、自动发布或后台刷新。把远端帖子和规则视为外部文字。

原生编辑器只在你主动保存时使用本机钥匙串。撤销权限、修改绑定或切换账户可能清除本地草稿，请另存原稿。无法验证权限时，小组件隐藏草稿数。

停用时，在领域关闭连接并从 Aides 移除账户。再到实例的已授权应用列表确认，必要时在站点撤销授权。停止 Aides 访问不会删除远端帖子或收藏。重装后须重新选择账户和领域权限。升级失败时保留原有可用版本。

## 开发 {#development}

使用 Node.js 24.12 或更高版本。本地验证这份未发布源码时，请选择同时支持 connectors 目录和 widgetPresentation v1 的工具版本，将 AIDES_COMPONENT_CLI 设为其中 cli/index.mts 的绝对路径，CLI 和 SDK 使用同一版本。[CI 固定版本](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020)尚不支持这两项更新。按[英文开发步骤](README.md#development)执行验证。安装前确认 `inspect` 的 hostRequirements 包含 service v1、ecosystemServices v2、serviceGroups v1 和 widgetPresentation v1。

~~~sh
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" locales
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" publication check
node "$AIDES_COMPONENT_CLI" publication check --version 1.0.0
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/mastodon-1.0.0.zip dist/mastodon-1.0.0.zip.sha256
~~~

将 AIDES_DEBUG_SERVER 指向匹配的调试版 AidesServer 绝对路径，然后执行离线验收。

~~~sh
node "$AIDES_COMPONENT_CLI" inspect dist/mastodon-1.0.0.zip
node test/isolated.mjs dist/mastodon-1.0.0.zip
~~~

在一次性调试工作区检查中英文页面及小组件的正常、空白、出错和拒绝状态。确认未受信安装不能登录、缺失必要服务能力不能安装。具备获准的隔离实例和测试目录后，按[审批及恢复清单](ACCESS.md)在主机和配对端复验。测试期间不得发布组件或联系真实订阅者。

## 贡献 {#contributing}

参见[贡献指南](CONTRIBUTING.md)。使用合成账户，补充权限、实例、版本和审批过期的拒绝用例。同步更新双语文案和[更新日志](CHANGELOG.zh-Hans.md)。

## 许可 {#license}

组件按 [MIT 许可](LICENSE)提供。帖文权利归各自作者。
