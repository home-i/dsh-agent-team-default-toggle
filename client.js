window.__ModuleLoader__.load({
  id: '@local/dsh-agent-team-default-toggle',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const PACKAGE_NAME = '@local/dsh-agent-team-default-toggle'
    const SERVICE_KEY = 'agentTeamDefaultToggle'
    const TEAM_PACKAGE = '@deepseek-ai/dsh-agent-team'
    const LOCALE_NAMESPACE = 'agentTeamDefaultToggle'

    function booleanCodec() {
      return {
        mode: 'strict',
        typeSymbol: `${PACKAGE_NAME}#boolean`,
        create: () => ({
          parse(value) {
            if (typeof value !== 'boolean') throw new TypeError('Expected a boolean value')
            return value
          },
        }),
      }
    }

    const bool = booleanCodec()
    const descriptors = [
      {
        id: `${PACKAGE_NAME}#${SERVICE_KEY}/getDefaultEnabled`,
        service: SERVICE_KEY,
        namespace: SERVICE_KEY,
        method: 'getDefaultEnabled',
        invocation: { kind: 'direct' },
        parameters: [],
        result: bool,
      },
      {
        id: `${PACKAGE_NAME}#${SERVICE_KEY}/setDefaultEnabled`,
        service: SERVICE_KEY,
        namespace: SERVICE_KEY,
        method: 'setDefaultEnabled',
        invocation: { kind: 'direct' },
        parameters: [
          { name: 'enabled', wire: 'enabled', source: 'json', codec: bool },
        ],
        result: bool,
      },
    ]

    const dictionaries = {
      en: {
        summary: 'Choose whether new root Sessions start with Agent Teams enabled.',
        label: 'Enable Agent Teams by default for new Sessions',
        hint: 'This affects new root Sessions and ordinary forks. Saved choices in existing Sessions are preserved.',
        loading: 'Reading the current default…',
        loadFailed: 'Could not read the current default.',
        saveFailed: 'Could not save the Agent Teams default.',
      },
      zh: {
        summary: '选择新建根 Session 是否默认开启智能体团队。',
        label: '新建 Session 默认开启智能体团队',
        hint: '设置适用于新建根 Session 和普通分叉；已有 Session 中保存的选择不会改变。',
        loading: '正在读取当前默认设置…',
        loadFailed: '无法读取当前默认设置。',
        saveFailed: '无法保存智能体团队默认设置。',
      },
    }

    function DefaultTogglePage(props) {
      const { view, t, getDefaultEnabled, setDefaultEnabled } = props
      const [enabled, setEnabled] = React.useState(false)
      const [loading, setLoading] = React.useState(true)
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')

      React.useEffect(() => {
        if (view === 'summary') return undefined
        let active = true
        Promise.resolve()
          .then(() => getDefaultEnabled())
          .then(result => {
            if (!active) return
            if (result.ok) {
              setEnabled(result.value)
              setError('')
            } else {
              setError(result.error?.message || t('loadFailed'))
            }
          })
          .catch(cause => {
            if (active) setError(cause instanceof Error ? cause.message : t('loadFailed'))
          })
          .finally(() => { if (active) setLoading(false) })
        return () => { active = false }
      }, [getDefaultEnabled, t, view])

      if (view === 'summary') return t('summary')

      const change = async event => {
        const next = event.currentTarget.checked
        setBusy(true)
        setError('')
        try {
          const result = await setDefaultEnabled(next)
          if (result.ok) setEnabled(result.value)
          else setError(result.error?.message || t('saveFailed'))
        } catch (cause) {
          setError(cause instanceof Error ? cause.message : t('saveFailed'))
        } finally {
          setBusy(false)
        }
      }

      return h('div', { style: { display: 'grid', gap: 8, padding: '12px 0' } },
        h('label', {
          style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, cursor: busy || loading ? 'default' : 'pointer' },
        },
        h('span', null, t('label')),
        h('input', {
          type: 'checkbox',
          role: 'switch',
          checked: enabled,
          'aria-checked': enabled,
          disabled: loading || busy,
          onChange: change,
          style: { accentColor: 'var(--dsw-alias-accent, #6688a8)', width: 18, height: 18, flex: '0 0 auto' },
        })),
        h('p', { style: { margin: 0, opacity: 0.76, fontSize: 13, lineHeight: 1.5 } }, t('hint')),
        loading ? h('p', { role: 'status', style: { margin: 0, fontSize: 13 } }, t('loading')) : null,
        error ? h('p', { role: 'alert', style: { margin: 0, color: 'var(--dsw-alias-danger, #b42318)', fontSize: 13 } }, error) : null,
      )
    }

    return {
      inject: ['remote', 'slots', 'locale'],
      async apply(ctx) {
        const disposeRemote = await ctx.remote.$mount({ package: PACKAGE_NAME, descriptors })
        ctx.effect(() => disposeRemote, 'agent-team-default-toggle: Remote client')
        ctx.effect(() => ctx.locale.register(LOCALE_NAMESPACE, dictionaries), 'agent-team-default-toggle: locales')

        const remote = ctx.get(`remote.${SERVICE_KEY}`)
        const getDefaultEnabled = () => remote.getDefaultEnabled()
        const setDefaultEnabled = enabled => remote.setDefaultEnabled(enabled)
        ctx.slots.inject('plugins.row.config', () => ctx.slots.register({
          name: 'plugins.row.config',
          key: `${TEAM_PACKAGE}#agent-team`,
          locale: LOCALE_NAMESPACE,
          inject: () => ({
            getDefaultEnabled,
            setDefaultEnabled,
          }),
        }, DefaultTogglePage))
      },
    }
  },
})
