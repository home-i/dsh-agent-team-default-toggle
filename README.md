# dsh-agent-team-default-toggle

为 DSH 的 Agent Teams 增加一个可选的默认开关。它写入 Agent Teams 插件的 `defaultEnabled` 配置，因此只影响新建根 Session 和普通分叉；已有 Session 的已保存选择保持原样，恢复 Session 时也不会重新应用默认值。

## 安装与使用

在 DSH 的 **Plugins** 页面打开 **智能体团队默认设置** 插件详情，配置页会直接显示“新会话的智能体团队默认值”开关。设置保存到当前 profile；Host 会保留 Agent Teams 行上的其他配置。

此插件面向已经包含 Agent Teams 和配置编辑服务的标准 DSH base profile。插件未启用时，不会修改任何 profile 配置。

## How it works

The bundle contributes a bilingual configuration page to its own **Plugins** detail view. Open the **Agent Teams default** bundle to find **Agent Teams for new Sessions**. Its owner-only Host operation updates the Agent Teams row through DSH's `configEditor.editRow`, preserving other fields such as `maxTasks`. The Agent Teams package applies the default only when a newly created root Session has no saved Team mode.

## Compatibility

- DSH `0.3.0-rc.1` and compatible `0.3.0-rc.1` package versions.
- A base-backed profile that includes the Agent Teams row and `configEditor` service.
- The switch changes the default for future root Sessions and forks; it does not change a current Session's mode. Change the current Team mode in the root Session's model and reasoning menu; descendants inherit it.

## Local installation

In **Plugins** → **Add plugin**, install `https://github.com/home-i/dsh-agent-team-default-toggle.git`. To work from a local checkout, choose **Install a third-party plugin** and enter the absolute path to this directory.

## License

MIT. See [LICENSE](LICENSE).
