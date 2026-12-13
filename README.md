# 智能体团队默认设置 · Agent Teams default

打开 **设置 → 智能体团队默认设置**，切换 **新会话默认开启智能体团队协作**。Windows 桌面版可按 `Ctrl + ,` 打开设置。也可以点 **插件 → 已安装 → 智能体团队默认设置**，在“包含的组件”上方操作。

切换后自动保存，影响之后新建的根会话和普通分叉。已有会话请在主会话的模型菜单中选择 **智能体团队协作**。停用此插件会隐藏配置入口，已保存的默认值仍然有效。

Open **Settings → Agent Teams default** or click **Plugins → Installed → Agent Teams default**. The switch saves automatically for future root sessions and ordinary forks. Existing sessions keep their own settings. Disabling the plugin hides the controls and retains the saved default.

## 安装 · Installation

在 **插件 → 添加插件 → 安装第三方插件** 中填入 Git 地址或本地仓库目录。私有仓库需要读取权限。

Use **Plugins → Add plugin** with `https://github.com/home-i/dsh-agent-team-default-toggle.git` or a local checkout.

DSH `0.3.0-rc.1` · Owner-only changes to `agent-team.defaultEnabled` via `configEditor.editRow` preserve `maxTasks`. · [MIT](LICENSE)
