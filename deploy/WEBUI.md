# Web UI 发布指引(NAS + Cloudflare Tunnel/Access)

> 本文档只描述接入步骤,**不代表已执行部署**。所有命令在 NAS 上手动执行。

## 架构

```
浏览器 ──HTTPS──> Cloudflare edge ──Tunnel──> cloudflared(NAS)──HTTP──> bot:8181
                       │
                 Cloudflare Access(登录鉴权在这一层)
```

- 应用层不做登录:`[webinterface] auth_method = none` 保持现状,鉴权完全交给
  Cloudflare Access。**因此绝不能把 8181 端口直接暴露公网**——只有 cloudflared
  出站隧道能访问它。
- Web UI 在 `/`,JSON API 在 `/api/*`。所有接口走同一套 `requires_auth` 约定,
  auth_method 换成 password/token 时 UI 无需改动。

## 配置项(configuration.ini)

```ini
[webinterface]
enabled = True
listening_addr = 127.0.0.1   ; 容器内用 0.0.0.0,由 compose 网络隔离
listening_port = 8181
is_web_proxified = True      ; 采信反向代理带来的访问者真实 IP(经由 ReverseProxied)
; 只有直接连进来的地址在这些网段里才采信上面那些头;默认值已包含 compose 网络里的 cloudflared
;trusted_proxies = 127.0.0.0/8, ::1/128, 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, fc00::/7
;honor_script_name = False   ; 挂在子路径下(X-Script-Name / X-Scheme)才打开
```

## docker compose(已内置,tunnel profile)

cloudflared 服务**已经写在仓库根目录的 `docker-compose.yml` 里**,挂在
`tunnel` profile 下,平时不启动。启用步骤:

```bash
cd <部署目录>
echo 'CLOUDFLARE_TUNNEL_TOKEN=eyJh...' > .env    # token 来自 Cloudflare 控制台
docker compose --profile tunnel up -d            # bot + cloudflared 一起拉起
docker compose logs -f cloudflared               # 看到 "Registered tunnel connection" 即通
```

- 不加 `--profile tunnel` 时行为与从前完全一致(只起 bot)。
- 不要给 bot 服务开 `ports`:两个容器在同一 compose 默认网络里,
  cloudflared 用服务名直接回源,8181 不暴露给宿主机/公网。
- `.env` 已被 gitignore,token 不会入库。

## Cloudflare 侧步骤(Zero Trust 控制台)

1. **Tunnel**:Networks → Tunnels → Create tunnel(Cloudflared 类型),
   复制 token 写进 `.env`;Public hostname 的回源 Service 填
   `http://botamusique:8181`(compose 服务名)。
2. **Access 应用**:Access → Applications → Self-hosted,域名同上;
   策略按邮箱/组放行;Session 时长按需(如 24h)。
3. (可选)Access → Service Auth 为自动化脚本发 Service Token。

## 用户身份、别名与个人歌单

Cloudflare Access 回源时会带上登录者邮箱(`Cf-Access-Authenticated-User-Email`),
Web UI 据此识别"是谁":

- 右上角头像 → 设置**别名**(显示名)。在 Web 上点的歌,队列、公告和统计页都显示别名;
  不设则用邮箱 @ 前面的部分。别名全站唯一(不分大小写),不能含 `< > & "`。
- **我喜欢的音乐**:正在放的歌旁边有心形按钮;队列、搜索、曲库、歌单里点每首歌的"更多"来收藏 / 取消。
  收进名为 `Favorites` 的歌单(和 Discord 里的 `/fav` 是同一张,没有就自动建),歌单页置顶显示。
- **歌单**页:每个人自己的歌单。任意页面点歌曲的"更多"→"加入歌单"可加入任意歌单,也可以
  把当前整个队列存成歌单;歌单可"立即播放 / 随机 / 追加到队列 / 单曲插播"。
  整张歌单入队后(网页播放、`/mylist`、`/playlist <链接>`),队列里折叠成一行歌单,
  显示正在播第几首;点开才列出歌曲(大歌单一次只渲染 100 首),也可以整组移出队列。
  还没读到信息的链接先用歌单里存的标题占位,不再显示成一串 https://…
- **公开 / 私人**:歌单默认私人。在歌单的"更多"里切换。公开的歌单
  出现在其他人歌单页的"大家的歌单"里(显示主人的别名,不显示邮箱;空歌单不列出)。
  别人看到的是只读视图:可以立即播放 / 随机 / 全部加入队列、单曲插播,单曲收藏或收进
  自己的歌单,或"复制到我的歌单"整份复制(副本默认私人,之后与原歌单互不影响)。
  改回私人后立刻从别人那里消失。
- 没有经过 Access(例如局域网直连 8181)时是"Guest":能点歌,没有自己的歌单,
  但能浏览和播放大家公开的歌单。
- **点歌人的头像**:队列、统计页和频道列表显示各人的 Discord 头像。bot 在有人发命令、进语音频道、
  用 Discord 登录或打开 Activity 时记下他的账号 ID、名字和头像(users 库的 `discord_user` 表);
  还没见过的人显示名字的第一个字。

**可选加固:校验 Access JWT。** 只读请求头的前提是 8181 不对外暴露(只能经 Tunnel 访问)。
想彻底防伪造,在 `configuration.ini` 加:

```ini
[webinterface]
access_team_domain = <你的团队名>.cloudflareaccess.com
access_aud = <Access 应用 Overview 页的 Application Audience (AUD) Tag>
```

开启后每个请求都校验 `Cf-Access-Jwt-Assertion`,没有合法 JWT 的一律 403
(局域网直连也会被拒,这是预期行为)。

## 用 Discord 登录(可选)

不想依赖 Cloudflare Access 识别身份时,可以让用户用 Discord 账号登录:

1. Developer Portal → 你的应用 → **OAuth2** → Redirects 加上
   `<public_url>/auth/discord/callback`,必须和下面的 `public_url` 拼出来的完全一致。
2. `configuration.ini`:

   ```ini
   [webinterface]
   auth_method = discord          ; 当门禁用;保持 none/token 时则是可选登录方式
   discord_client_id = <Client ID>
   public_url = https://music.example.com
   ```

   Client Secret 放进 `.env` 的 `DISCORD_CLIENT_SECRET`(优先于 ini 里的
   `discord_client_secret`),**不要提交进仓库**。
3. 路由:`/auth/discord/login` → Discord 授权 → `/auth/discord/callback`;
   退出必须 `POST /auth/logout`(返回 JSON)。`GET /auth/logout` 只显示页面、**不会退出**,
   这样别的网站没法用一张指向它的图片把人登出。

- `auth_method = discord`:没登录的网页跳去登录,`/api/*` 返回 401 JSON;
  只放行和 bot 在同一个服务器里的账号,其他人 403。
- `auth_method = token`:令牌页多一个"用 Discord 登录"按钮,同服务器的账号可以代替令牌。
- 身份:用 `/bind` 绑定过的 Discord 账号登录后就是绑定的那个 Web 身份(歌单、收藏都在);
  没绑定过的身份是 `discord:<用户 ID>`,并自动记一条绑定,不需要再 `/bind`。
  用 Discord 登录后,身份优先于 Access 邮箱头(JWT 校验仍然照常要求)。
- 会话 Cookie 由 `flask_secret` 签名(不配置时随机生成一次存进 settings 库),
  `HttpOnly`、`SameSite=Lax`,`public_url` 是 `https://` 时还带 `Secure`。Cookie 里**不放 Discord 的 access / refresh
  token**,它们和服务器列表存在服务端的 settings 库(`[discord_oauth]` 段,和 `flask_secret` 同一个文件),
  所以 bot 重启后已登录的人照常用,不用重新登录。Discord 判定 token 失效(用户取消授权)、这个人退出登录,或者 Discord 新给的服务器列表里已经没有 bot 服务的服务器时,
  那一行会删掉(Discord 暂时连不上不算);超过 7 天没用过的(会话 Cookie 也过期了)读到时和 bot 启动时删掉。
  封禁、`allowed_guilds` 和成员检查每个请求都重新算,不受重启影响。

## 不用 Access 直接上公网(用 Discord 登录)

整站不套 Cloudflare Access、让用户在应用里用 Discord 登录时,Tunnel 后面就是公网。
上线前逐项确认(`https://music.example.com` 换成自己的域名):

**Cloudflare 侧**

- [ ] 域名的 SSL/TLS → Edge Certificates 打开 **Always Use HTTPS** 和 **HSTS**
      (先用较短的 max-age 试,确认没问题再加长)。会话 Cookie 带 `Secure`,走 http 登录不上。
- [ ] Tunnel 的 Public hostname 回源 `http://botamusique:8181`。整站和 `/api/` 下的任何路径都不套 Access,
      原因见下一节。

**NAS / compose**

- [ ] **绝不发布 8181**:`docker-compose.yml` 里 `ports` 保持注释,路由器 / 防火墙也不转发 8181。
      8181 能被直接访问的话,请求就绕过了 Cloudflare 的 HTTPS、Access 和 WAF。
- [ ] `cloudflared` 用 compose 里固定的版本,和 bot 在同一个 compose 网络。

**configuration.ini**

```ini
[webinterface]
enabled = True
listening_addr = 0.0.0.0
auth_method = discord
access_email_header =
is_web_proxified = True
public_url = https://music.example.com
; trusted_proxies 保持默认(本机 + 私有网段,包含 cloudflared 的容器地址)
; honor_script_name 保持 False(Tunnel 回源到根路径,不需要 X-Script-Name)

[bot]
max_download_mb = 300   ; 单个链接下载上限(MB),0 = 不限

[discord]
allowed_guilds = <你自己的服务器 ID>   ; bot 不打算给陌生人用时一定要填
```

- [ ] `auth_method = discord`。`none` 等于谁都能控制 bot。
- [ ] `access_email_header =` 留空。没有 Access 时,请求头 `Cf-Access-Authenticated-User-Email` 是访问者
      自己可以随便写的,令牌 / 密码登录时会被当成身份。(`auth_method = discord` 时 Discord 身份优先,
      这个头不起作用,但关掉更稳妥。)
- [ ] `is_web_proxified = True`,`trusted_proxies` 用默认值。bot 只采信 **直接连进来的地址** 在
      `trusted_proxies` 里的请求带的 `Cf-Connecting-IP` / `X-Real-IP`;8181 没发布时直接连进来的
      只有 cloudflared。别的来源带这些头会被忽略,伪造 IP 绕不过限流和输错封禁。
      cloudflared 不在默认网段里(比如跑在别的机器上)时,把它的地址加进 `trusted_proxies`。
- [ ] `honor_script_name = False`。它管 `X-Script-Name` 和 `X-Scheme` 两个头:Tunnel 后面访问者自己就能带,
      关着时一律不认。只有用 nginx 之类把 Web 界面挂在子路径(`/music`)下、并由代理设置这两个头时才打开;
      打开后同样只认 `trusted_proxies` 里来的请求。
- [ ] `[discord] allowed_guilds` 填上自己的服务器,`[bot] max_active_sessions` 设个上限(比如 3);
      Developer Portal → Bot 关掉 **Public Bot**,别人就没法把 bot 邀请进他们的服务器。
      `allowed_guilds` 之外的服务器,Discord 命令、网页和 Activity 都用不了。
- [ ] `flask_secret` 不是默认值(或者不写,让 bot 自己生成并存进 settings 库)。
- [ ] `max_download_mb`:YouTube / B 站等链接的单个下载超过这个大小就不下载,防止有人点几十 GB 的视频
      把磁盘写满。

**应用会自动做的(默认开着,一般不用改)**

- **CSRF**:靠会话 Cookie 登录的请求,除 GET 以外的 `/api/*`、`/auth/*` 调用必须同源(`Origin` /
  `Sec-Fetch-Site` 是本站或 Activity 的 `<app id>.discordsays.com`),请求体用 JSON
  (`Content-Type: application/json`);表单、`multipart/form-data`、`text/plain` 一律 403。
  网页版本来就是这样发的;自己写脚本调接口时照着带上 `Origin: https://music.example.com` 和 JSON 请求体。
  Activity 用 `Authorization: Bearer` 令牌,不靠 Cookie,不受这条影响。
- **会话 Cookie**:`HttpOnly`、`SameSite=Lax`,`public_url` 是 `https://` 时还带 `Secure`(所以 `public_url`
  一定要写 https 地址);里面不存 Discord 的 token(token 在服务端的 settings 库里,重启不掉线)。
  所以 settings 库(`data/db.ini`)和它的备份要和 `.env` 一样只给自己看。
- **退出登录**只认 `POST /auth/logout`,`GET` 不会退出。退出时服务端存的 Discord token 一起删掉,
  这个人在别的浏览器里的会话也要重新登录。
- **封禁**:`/userban` 封掉的人在网页和 Activity 里也一样被拒(以前只拦 Discord 命令)。
  `/globalban` 封人时,服务端存的这个人的 Discord 登录一起删掉(bot 主人除外)。
- **安全响应头**:CSP 只允许本站脚本;`frame-ancestors` 只允许本站和 Discord
  (`[webinterface] frame_ancestors`,Activity 要嵌在 discord.com 里),别的网站嵌不进来(点击劫持);
  `X-Content-Type-Options: nosniff`、`Referrer-Policy: no-referrer`。
- **限流**(`[webinterface] rate_limit`):搜索、点歌入队、歌单导入、Discord 登录、令牌校验
  按登录身份和选中的服务器计数,没有身份才按 IP。Activity 的请求都从 Discord 代理的 IP 来,
  只按 IP 会把所有人一起限住。超限返回 429(带 `Retry-After`)。
- **输错令牌 / 密码**:同一 IP 超过 `max_attempts` 次后 `ban_minutes`(默认 15)分钟内不能再试;
  已经登录的会话、用 Discord 登录的人不受影响。令牌现在是 22 个字符(以前 7 个)。
- **不让 bot 访问内网**:用户给的链接、跳转、DNS 重绑定都到不了局域网和 NAS 本身。
  bot 进程里由 `[bot] block_private_network` 拦,容器里的 ffmpeg 等子进程由
  `BAM_EGRESS_FILTER` 拦(见 `deploy/DOCKER.md`「禁止访问内网」)。
- Web 服务用 waitress(生产 WSGI 服务器),不再是 Flask 的开发服务器。

**上线后验证**

- [ ] `curl -sI http://music.example.com/` 是 301 跳到 https;`curl -sI https://music.example.com/`
      带 `Strict-Transport-Security`。
- [ ] 从外网 `curl -m 5 http://<NAS 公网 IP>:8181/` 连不上。
- [ ] 无痕窗口打开首页 → 跳 Discord 登录;登录后浏览器开发者工具里 session Cookie 是 `Secure` + `SameSite=Lax`。
- [ ] 不在 `allowed_guilds` 服务器里的 Discord 账号登录后被拒(403)。
- [ ] `curl -X POST https://music.example.com/api/controls -H 'Cookie: session=<自己的>' -d 'action=pause'`
      (不是 JSON、不带 Origin)返回 403;网页上的暂停按钮照常能用。
- [ ] 打开 `https://music.example.com/auth/logout` 不会退出,点页面上的退出按钮才退出。

## 管理接口(日志、缓存)由 bot 自己检查权限

用 Discord 登录上公网时,**不要**给 `/api/logs`、`/api/cache` 单独套 Cloudflare Access。
这些接口是页面在后台请求的:Access 会回一个跳到登录页的 302,后台请求走不完这个登录,
页面只会显示"读取日志失败 / 读取缓存失败"。Discord Activity 里更没有地方完成 Access 登录。

所以 bot 自己的检查是这些接口唯一的门:

| 路径 | 谁能用 |
|---|---|
| `/api/logs`、`/api/logs/debug`、`/api/logs/download` | bot 主人(`[bot] admin` 里的 Discord ID);填了 `log_viewers` 就只有列出的人 |
| `/api/cache` 和它下面的所有路径 | bot 主人 |
| `/api/logs/client` | 所有登录的人(浏览器上报前端报错,只能写,全局限速) |

没登录返回 401,登录了但没有权限返回 403;没有权限的人在界面上看不到日志和缓存的入口。

验证:无痕窗口打开 `https://music.example.com/api/logs` 和 `https://music.example.com/api/cache`,
看到的是 bot 的 `{"error":"login_required",…}`。

## Discord Activity(在 Discord 里打开控制面板,可选)

在语音频道里点 **Activities(火箭图标)** 就能打开 bot 的控制面板:队列、搜索、播放控制,
和网页版是同一个界面。声音照旧由 bot 推进语音频道,Activity 只是遥控器;面板固定操作
**打开它的那个服务器**,不显示服务器切换。

下文的 `<PUBLIC_HOST>` 是以后对外的 HTTPS 主机名(例如 `music.example.com`,还没定)。

### 工作方式

1. Discord 在 iframe 里打开 `https://<应用 ID>.discordsays.com/?frame_id=…&instance_id=…`,
   经 Discord 的代理转到 `https://<PUBLIC_HOST>/`。带着这两个启动参数时,首页和打包的静态资源
   不需要登录(里面没有数据)。
2. 前端用 Embedded App SDK 的 `authorize()` 拿到 code(scope `identify guilds`),
   `POST /api/activity/token {code, guild_id, channel_id}`。
3. 服务端用 Client Secret 换 Discord access token,读 `/users/@me` 和 `/users/@me/guilds`,然后
   **不信 SDK 给的上下文**,逐项核对:bot 在这个服务器;用户是成员(OAuth 服务器列表,或 bot 查成员);
   按 bot 网关的语音状态,用户此刻就在这个语音频道里。从文字频道启动的(聊天框的应用按钮、`/launch`)
   要求用户此刻在这个服务器的某个语音频道里,令牌绑到那个语音频道;SDK 给的是另一个语音频道、
   别的服务器的频道或查不到的频道,一律拒绝。都对了才签发我们自己的短期令牌
   (`activity_token_ttl` 秒,默认 15 分钟,用 `flask_secret` 签名,可撤销)。
4. 前端调 SDK 的 `authenticate()`,之后所有 API 请求带 `Authorization: Bearer <令牌>`。
   令牌只在内存里,不写 localStorage,不用 Cookie。快到期时 `POST /api/activity/refresh`
   换新令牌(会再核对一次语音频道,人已经离开就不续);关闭时 `POST /api/activity/logout` 作废。
5. 权限和用 Discord 登录网页版一样(`web_context` 的规则:bot 主人、管理服务器权限……),
   打开 Activity 的服务器是默认服务器。`auth_method` 是什么都不影响 Activity。
   被 `/userban` 封掉的人、`[discord] allowed_guilds` 以外的服务器,Activity 一样打不开。
6. 外部图片(搜索结果封面、头像)经 `/api/thumbnail/external` 转发(只代理 YouTube / Bilibili /
   Discord CDN 等图床),所以 **不需要** 给图床另外登记 URL Mapping,也用不着 `patchUrlMappings`。

### Developer Portal 配置(应用 ID `1568438278825181214`)

1. **Activities → Settings**:打开 **Enable Activities**。Discord 会自动建一条入口命令
   (Entry Point,`PRIMARY_ENTRY_POINT`,默认叫 `Launch`)。Supported Platforms 勾上
   Web / Desktop / iOS / Android;手机的方向锁定选 Unlocked(竖屏横屏都适配了)。
2. **Activities → URL Mappings**:Root Mapping 设成 `/` → `<PUBLIC_HOST>`(只填主机名,
   不带 `https://`、不带路径)。不需要别的映射。
3. **OAuth2**:
   - 记下 Client ID 和 Client Secret(和"用 Discord 登录"是同一对)。
   - Redirects 至少要有一条(SDK 授权本身不用跳转):已经配了 `<public_url>/auth/discord/callback`
     就够了,没有的话加一条 `https://127.0.0.1` 当占位。
   - scope 不用在 Portal 里设:前端请求 `identify` 和 `guilds`,用户第一次打开时 Discord 弹窗确认。
4. **入口命令**:Portal 里自动建的那条可以改名字和描述。bot 同步全局斜杠命令时会读出现有的入口命令
   原样一起提交(Discord 的全局同步是整体覆盖,不带上会被拒:错误码 50240);如果 Discord 上一条都没有、
   而 `activity_enabled = True`,bot 会登记一条 `/launch`(由 Discord 直接打开 Activity)。
5. **Installation**:保持 Guild Install(bot 本来就要装进服务器)。

### bot 配置

```ini
[webinterface]
activity_enabled = True
activity_token_ttl = 900
discord_client_id = 1568438278825181214
public_url = https://<PUBLIC_HOST>
; Client Secret 放 .env 的 DISCORD_CLIENT_SECRET
```

改完重启 bot:日志里会看到全局斜杠命令重新同步一次(开关 Activity 也算命令变了)。

### 网络 / 安全响应头

- `<PUBLIC_HOST>` 要能从公网直接访问:Discord 的代理在它自己的服务器上取页面,
  **不能挡在 Cloudflare Access 的交互登录后面**(Tunnel 本身没问题)。前面「不用 Access 直接上公网」的
  清单同样适用(HTTPS / HSTS、不发布 8181、`trusted_proxies`、`allowed_guilds`……)。
- Activity 的请求经 Discord 代理到达,带 `Authorization: Bearer <令牌>`,不用 Cookie,所以不受 CSRF 那条
  (Cookie 登录的非 GET 请求必须同源 JSON)限制。
- 登录限制:`POST /api/activity/token` 的请求都从 Discord 代理的少数几个 IP 来,所以只有**换令牌失败**
  (code 无效、不是成员、不在语音频道……)按 IP 计数,换成功的按 Discord 账号限流,超了都返回 429;
  只有此刻就在那个语音频道里、没被封禁、服务器在 `allowed_guilds` 里的人才拿得到令牌;
  令牌有效期 `activity_token_ttl`(默认 900 秒),续期和退出也限流,离开语音频道后不再续期。
- 响应头(加固那边负责):CSP 的 `frame-ancestors` 要放行 `https://discord.com`、
  `https://*.discord.com`、`https://*.discordsays.com`;`img-src` 要允许 `blob:`(Activity 里的图片
  是带令牌取回来再用 blob URL 显示的);`connect-src 'self'` 就够。不能发 `X-Frame-Options: DENY`。

### 上线前检查清单

- [ ] 公网域名定了,`<PUBLIC_HOST>` 已替换进 URL Mapping 和 `public_url`,`https://<PUBLIC_HOST>/api/activity/config` 返回 `enabled: true`。
- [ ] Portal 里 Activities 已开启,入口命令存在;bot 重启后日志显示全局命令同步成功,入口命令还在(客户端的 App Launcher 里能看到)。
- [ ] Client Secret 只在 `.env`,没进 git;`flask_secret` 不是默认值(令牌用它签名,换了就全部失效)。
- [ ] 桌面客户端:进语音频道 → 火箭图标 → 打开 → 第一次弹授权 → 看到当前服务器的队列,能播放 / 暂停 / 跳过 / 搜索点歌,声音从 bot 出来。
- [ ] 手机客户端(竖屏):布局不溢出,刘海和底部手势条不挡按钮;缩成画中画时只剩迷你播放条。
- [ ] 不在语音频道的人打开(或从别的频道转发的邀请)被拒,提示"先进入语音频道";人在语音频道里时,从文字频道启动也能用。
- [ ] 被 `/userban` 的账号打开 Activity 被拒;解封后能打开。
- [ ] bot 不打算让陌生人邀请:Portal → Bot 关掉 **Public Bot**,`[discord] allowed_guilds` 填了自己的服务器,
      `[bot] max_active_sessions` 设了上限。
- [ ] 离开语音频道后,最多一个 `activity_token_ttl` 内面板提示需要重新打开。
- [ ] 搜索结果封面、队列封面在 Activity 里都显示(外部图片走代理)。
- [ ] 浏览器开发者工具里没有 CSP / frame-ancestors 报错。
- [ ] 应用要对外公开前:按 Discord 的要求完成应用验证(未验证的应用,Activity 的可用范围有限制)。

## 语音频道与跟随(设置 → 频道)

- 实时显示服务器的语音频道(按分类分组,和 Discord 里的顺序一致)和每个频道里的人。
- **设为默认**:bot 启动时进这里;优先于 `[discord] channel`。
  **不设默认频道**则启动时不进任何频道,等有人 `/play` 或 `/join`。
- **移到这里**:让 bot 立刻过去。**离开语音**:暂停并退出语音频道。
- 只有 bot 有「查看频道 / 连接 / 说话」权限的语音频道才能进;没权限的显示锁标记。
  舞台频道不支持;服务器的 AFK 频道标为 AFK,跟随模式不会进去。
- 跟随模式:
  - *原地不动*(默认)。
  - *跟随人群*:bot 所在频道没人了(其他 bot、`when_nobody_in_channel_ignore` 里的不算),
    就去最后离开的那个人去的频道;那人下线了就去人最多的频道。
  - *跟随某人*:始终跟着指定的人;对方离线或进了 AFK 频道时按 *跟随人群* 处理。
  - 可选"服务器上一个人都没有时回默认频道"。
  - bot 不在语音频道里(还没人叫过、被 `/leave` 了)时,跟随模式不会自己进频道。
- 有人换频道后等 2.5 秒再决定,来回切频道不会把 bot 带着乱跑。
- 开着跟随时,`when_nobody_in_channel = pause/stop` 不会在 bot 即将跟过去时误暂停/清空队列。
- 有人把 bot 从语音里断开(右键 → 断开连接)时,bot 会暂停播放。

## 没人时自动暂停(设置 → 频道)

- bot 所在频道连续没人(其他 bot 不算)达到设定分钟数就暂停,默认 5 分钟,0 = 关闭。
- 默认有人回到频道就自动继续;只恢复它自己暂停的,不会替人恢复手动暂停。
- 开着跟随模式时优先跟过去,不会暂停。
- 与 ini 里的 `when_nobody_in_channel`(立即暂停/停止)相互独立,一般保持那个为 `nothing` 即可。
- 连续没人达到"离开"的分钟数(默认 10,0 = 关闭)就离开语音频道;队列保留,停在离开时的位置。
  之后会话照常按 `session_idle_minutes` 休眠。
- 默认开着"有人进语音时自动回来":服务器里有人进了语音频道(AFK 频道不算),bot 就回去
  (原来那个频道有人优先,否则去人最多的),并按上面的"有人回来时自动继续播放"继续放;会话已经休眠也会被叫醒。
  只有自己离开时队列里还有歌才会回来;有人 `/leave` 或把 bot 踢出去不会触发。

## 曲库范围(设置 → 服务器)

- 默认勾着"使用所有服务器共用的整个曲库",和以前一样。
- 取消勾选后,这个服务器的曲库页、`/search`、按标签加歌、文件命令、自动补全和 autoplay 只看
  在本服务器加过的歌(进过队列、放过、从缓存存进曲库时选的是这个服务器)。
  这些本来就是这里的人点的,网址 / 电台条目也对本服务器所有人可见。
- 归属记在 music 库的 `music_origin` 表;第一次升级时按播放记录补上以前各服务器放过的歌
  (加服务器字段之前的旧记录不算)。个人歌单和已经在队列里的歌不受影响。

## 曲库里每首歌是谁第一次点的

- 曲库页每首歌的歌手后面是第一次点它的人(Discord 头像和名字),鼠标停在上面能看到日期。
  每个服务器各记各的,只显示本服务器的人。
- 自动播放挑的、没登录的访客点的不算;还没有人点过的、开始记录之前就在曲库里的不显示,下一个点它的人会记上。
- 自动播放挑到有记录的歌时,队列、正在播放和 Discord 里写的也是这位第一次点它的人,并标明是 Autopilot 挑的:
  网页在头像角上挂一个 ∞(手机上在名字前面),鼠标停上去写着"Autopilot 挑的,最早是谁点的、哪天";
  Discord 里写"Autopilot 挑的,最早是谁点的"。没有记录的只写 Autopilot。
  头像上没有 ∞ 的就是有人点的,开着自动播放时也一样。只是显示:播放统计照旧算自动播放的,放不了的提醒也不会找他。
- 从缓存存进曲库的歌沿用原来那位;没有记录时是存它的人。
- 歌从曲库里删掉,记录一起删;以后再点算新的一首。清理过期缓存时,Spotify 下载的歌也会从曲库里去掉。

## 曲库按歌手分类

- 曲库页默认按歌手列出,认不出歌手的和不是音乐的都在"未分类"。每首歌依次看:本地文件的标签;
  bot 已经认出来的歌手(YouTube Music、曲库匹配、Shazam);标题里写着的;都没有、或者分不清哪边是歌手时
  才交给 Claude 读标题。
  翻唱算在表演者名下;几位歌手一起的歌,在曲库里有自己的歌的那几位名下都能找到。
- 同一位歌手的不同写法(周杰伦 / 周杰倫 / Jay Chou)归到一起,依据是 MusicBrainz 的别名,
  和标题里并排写着的两种写法。
- 分类在后台进行,不影响播放。已有的歌启动后自动补,重启从剩下的接着来;问过的不重复问。
- 让 Claude 读标题需要在 `.env` 里写 `ANTHROPIC_API_KEY`,用 `claude-sonnet-5-5`,一次 20 首,
  只发标题、频道名和时长。不设时这些歌留在"未分类",设好重启后会补上;
  也可以在别处读好,用 `scripts/apply_artist_readings.py` 写进去(先加 `--dry-run` 看会改什么)。

## Autopilot 与 Auto Autopilot

- Autopilot 就是自动播放模式。从网页、`/autopilot` 或队列放完后 Discord 面板上的 Autopilot 按钮打开时,
  会一起取消暂停、在 bot 不在语音里时进点的人所在的频道,马上开始放。曲库里一首能挑的都没有时不打开,并说明原因。
- Auto Autopilot:说一句想听的感觉,Claude(`claude-sonnet-5-5`)想出真实存在的歌,每首用歌单导入的匹配找到
  YouTube 上的那一首,对不上的丢掉;一次 8 首,还没放的剩 3 首以下、而且真的在放时再要一批。同一个 vibe 里不重复。
  发出去的只有这句话、这个服务器最常放的歌手名(最多 15 个,只算这个服务器看得到的曲库)和这个 vibe 已经给过的歌名。
  句子里写明的年代、语言、曲风等是硬条件;写了年代的("00 年代""90s"),发行年份不在里面的歌直接不要。
  Claude 偶尔给出 "completely accurate placeholder — x" 这种占位,不拿去搜;一次回答里能用的不到 3 首时马上再问一次。
- 有人点歌时,点的歌排在所有还没放的 Autopilot 挑的歌前面(当前曲和更早点的歌之后)。
- 换一句话:上一句挑的还没放的歌拿掉,当前曲接着放。关掉、或者把播放模式换成别的:vibe 清掉,还没放的
  Autopilot 挑的歌拿掉,当前曲和有人点的歌留着。
- Auto Autopilot 带进曲库的歌,"第一次点它的人"记在开这个 vibe 的人名下;队列里仍显示是 Autopilot 挑的。
- 需要 `.env` 里的 `ANTHROPIC_API_KEY`;不设时普通的 Autopilot 照常能用,Auto Autopilot 显示"还没开通"。
- 限额在 `[autopilot]`(见 configuration.example.ini),网页和斜杠命令共用:每人 10 分钟 5 次开 / 换 vibe,
  每个服务器每小时 12 次请求 Claude,整个 bot 每天 300 次(马上再问的那一次也算)。要不到歌(超限、没对上、接口出错)时不会停:
  曲库里有歌就先随便挑几首接着放,网页上写明原因,过一会儿再试。每天的次数记在内存里,重启从零数。

## 长视频开播与等待进度

- 点歌后、出声之前,进度条的位置显示走到哪一步(读取视频信息 → 连接 → 缓冲 → 播放)、
  已等待时间、预计还要几秒开播、下载速度。读取信息阶段没有速度数据,按最近几次的耗时估算。
- 开播后如果还在后台下载,进度条上浅色部分是已下载的位置;
  队列里正在预下载的歌显示下载百分比。
- Discord 里只有在大家真的在等(当前曲还没出声)超过 6 秒时才播报一次在等什么、还要多久;
  后台预下载、已经边下边播的都不再刷屏。
- 在面板里点的歌(Activity、网页、Windows 小程序)不在 Discord 频道里发文字:下载进度看面板,放不了时面板弹提示。
  用斜杠命令点的和 Autopilot 挑的照旧。同一首两边都点了,各按各的来;放不了、一起移出队列时,频道里会告诉用命令点的那位。
- 实测(B 站 50 分钟视频,2026-10-08):点歌到出声 9.7 秒 → 5.6–6.0 秒。剩下的主要是
  yt-dlp 读取视频信息(B 站约 4.5 秒,会请求网页/合集/签名/格式/章节好几个接口)。
  放过的歌在缓存里,秒开;排在后面的歌在前一首播放时已经预下载好。

## 跳过非音乐片段(SponsorBlock)

- YouTube / B 站视频播放时自动跳过社区标注的片段:MV 片头片尾的说话、赞助口播、求三连等。
- 进度条上用斜纹标出会被跳过的位置。
- 配置见 `configuration.example.ini` 的 `sponsorblock` / `sponsorblock_categories`。
- B 站多 P 视频的片段对应不到具体是哪一 P,这种情况不跳。

## 导入歌单(歌单页 → 导入歌单)

- 支持 YouTube 播放列表、网易云音乐 / QQ 音乐歌单、Spotify 歌单/专辑,可以导入成新歌单或追加到当前歌单。
  QQ 音乐的分享链接(i2.y.qq.com/...playlist.html?id=)、网页版链接和 c6.y.qq.com 短链都可以。
- 网易云 / QQ 音乐在海外基本没有音源,Spotify 本身不提供音频,所以这几个只读歌名/歌手/时长,
  再去 YouTube 按"时长接近 + 官方频道优先 + 排除翻唱/现场/AMV"挑最像的一个。
  找不到的会列出来。导入几百首大约要一两分钟,页面上有进度。
- Spotify 歌单 100 首以内不需要任何凭据(读公开嵌入页);超过 100 首时,配置了
  `[spotify] client_id / client_secret`(和 `/spotify` 命令同一套)才能读完整列表,否则只导入前 100 首。
- 实测(2026-10-08):网易云 262/265、Spotify 78/79、YouTube 9/9、QQ 音乐 270/398;
  每 100 首匹配约 30–40 秒。QQ 那个歌单以抖音/独立音乐人的中文歌和片段版为主,
  很多在 YouTube 上本来就没有,没匹配上的会列出来。
- 简体歌单会同时用简体和繁体搜索、比较时统一转简体(YouTube 上中文歌多为繁体标题)。

## 绑定 Discord 账号

- 网页右上角头像 → **绑定 Discord 账号**,生成 6 位绑定码(10 分钟有效),
  在服务器里输入 `/bind code:123456`(回复只有你自己看得到)。
- 绑定后在 Discord 里:
  - `/mylist`:列出我的歌单;
  - `/mylist playlist:<名字或序号> [shuffle:True]`:把歌单加入播放队列(歌单名可以自动补全);
  - `/fav [playlist]`:把当前这首加入歌单(默认 Favorites,没有就自动建);
  - `/unbind`:解除绑定。
- 还没设别名的话,绑定时自动用 Discord 显示名当别名;统计页会把同一个人在 Discord 和网页上的点歌合并成一行。
- 按 Discord 用户 ID 识别,改昵称不影响绑定。
- 绑定码输错 5 次锁 10 分钟。

## 缓存

- **缓存**页(更多 → 缓存):下载缓存占用、每首的大小/播放次数/最后使用时间。固定 = 自动清理永不删除;
  存入曲库 = 复制进本地曲库(`music_folder/saved/`);超过 `tmp_folder_max_size`(默认 4GB)时
  按"最久没用"淘汰,播放 ≥3 次的歌最后才淘汰。
- **链接下载上限**:`[bot] max_download_mb`(默认 300MB),单个视频 / 音频超过就不下载。

## 界面语言(i18n)

设置 → 我的 里可切换 English / 简体中文 / 日本語,选择存在浏览器 localStorage(`lang`)。
没选过时按浏览器语言自动匹配(zh-* → 简体中文,ja-* → 日本語,其余 English)。
只影响 Web UI;bot 在 Discord 里的回复由 `[bot] language` 决定。斜杠命令的说明则按每个人自己的 Discord 语言显示(英文 / 简体中文 / 日文)。

文案在 `webui/src/i18n/`:`en.ts` 是基准,`zh-CN.ts`、`ja.ts` 必须有同样的 key
(缺 key 时 `npm run build` 的类型检查直接报错)。加新语言:复制一份语言包,在
`i18n/index.ts` 的 `LOCALES` / `MESSAGES` / `detect()` 里登记即可。

## 日志(更多 → 日志)

遇到 bug 时不用再翻 `docker compose logs`:

- 实时滚动显示 bot 日志,可按级别(全部 / 信息 / 警告 / 错误)筛选、搜索;
  带异常的行点开看完整调用栈。第三方库(discord.py、Flask 路由异常)的警告和错误也会收进来。
- **跨重启保留**:日志同时写进 settings 库旁边的 `logs/bot-log.jsonl`(Docker 里是
  `data/logs/`,2MB 滚动、保留 3 份)。bot 崩溃 / 被 watchdog 杀掉重启后,面板里
  "bot 已重启"分隔线上方就是崩溃前的日志。
- **调试日志**开关:临时把日志级别调到 DEBUG,30 分钟后自动关;复现 bug 时打开。
- 浏览器里的前端 JS 报错也会上报,记为 `bot.webui`(同一条 10 秒内只报一次,全局每分钟最多 30 条)。
- **下载**:导出为文本文件,开头带版本、Python / yt-dlp 版本、播放状态,直接贴给别人(或 Claude)排查。
- 谁能看:`[webinterface] log_viewers` 留空 = 只有 bot 主人(`[bot] admin`)。填了逗号分隔的身份
  (Access 邮箱、`user:<用户名>` 或 `discord:<用户 ID>`)就只有列出的人能看,主人自己也要写进去。
  其他人看不到"日志"这一项。日志里会有其他用户的别名 / 邮箱和点歌记录。

## 验证清单(部署后手动)

- [ ] 域名打开即 Web UI,未登录时被 Access 拦截。
- [ ] 直连 NAS IP:8181 从公网不可达(仅 Tunnel 出站)。
- [ ] `/api/status` 轮询正常、控件/队列/搜索/统计各页可用。
- [ ] 右上角显示的是自己的 Access 邮箱;设置别名后点一首歌,队列里显示别名。
- [ ] bot 不在语音频道时,页面顶部有提示;设置 → 频道 里能让 bot 进出频道。
- [ ] 开了 Discord Activity 的话:按上面"Discord Activity → 上线前检查清单"逐项过一遍。
