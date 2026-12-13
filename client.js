window.__ModuleLoader__.load({
  id: '@local/dsh-agent-team-default-toggle',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const PACKAGE_NAME = '@local/dsh-agent-team-default-toggle'
    const SERVICE_KEY = 'agentTeamDefaultToggle'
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
        title: 'Agent Teams for new Sessions',
        hint: 'Applies only to new root Sessions and ordinary forks. Existing Sessions are unchanged.',
        loading: 'Reading the current default…',
        saving: 'Saving the Agent Teams default…',
        loadFailed: 'Could not read the current default.',
        saveFailed: 'Could not save the Agent Teams default.',
        ownerRequired: 'Only the profile owner can change this setting.',
        retryLoad: 'Reload saved value',
        retrySave: 'Retry save',
      },
      zh: {
        title: '新会话的智能体团队默认值',
        hint: '仅影响新建根 Session 和普通分叉，不会更改当前或已有会话。',
        loading: '正在读取当前默认设置…',
        saving: '正在保存智能体团队默认设置…',
        loadFailed: '无法读取当前默认设置。',
        saveFailed: '无法保存智能体团队默认设置。',
        ownerRequired: '只有 profile 所有者可以更改此设置。',
        retryLoad: '重新读取已保存的设置',
        retrySave: '重试保存',
      },
    }

    function DefaultToggleSetting(props) {
      const { t, getDefaultEnabled, setDefaultEnabled } = props
      const [enabled, setEnabled] = React.useState(false)
      const [loading, setLoading] = React.useState(true)
      const [ready, setReady] = React.useState(false)
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState('')
      const [failureKind, setFailureKind] = React.useState('')
      const [retryEnabled, setRetryEnabled] = React.useState(false)
      const titleId = React.useId()
      const hintId = React.useId()
      const active = React.useRef(true)

      const ownerError = result => result?.error?.code === 'agent-team-default-toggle/owner-required'

      const readDefault = React.useCallback(async () => {
        setLoading(true)
        setError('')
        setFailureKind('')
        try {
          const result = await getDefaultEnabled()
          if (!active.current) return
          if (result.ok) {
            setEnabled(result.value)
            setReady(true)
          } else {
            setReady(false)
            const isOwnerError = ownerError(result)
            setFailureKind(isOwnerError ? 'owner' : 'load')
            setError(t(isOwnerError ? 'ownerRequired' : 'loadFailed'))
          }
        } catch {
          if (!active.current) return
          setReady(false)
          setFailureKind('load')
          setError(t('loadFailed'))
        } finally {
          if (active.current) setLoading(false)
        }
      }, [getDefaultEnabled, t])

      React.useEffect(() => {
        active.current = true
        void readDefault()
        return () => { active.current = false }
      }, [readDefault])

      const saveDefault = React.useCallback(async next => {
        setBusy(true)
        setError('')
        setFailureKind('')
        try {
          const result = await setDefaultEnabled(next)
          if (!active.current) return
          if (result.ok) {
            setEnabled(result.value)
            setReady(true)
          } else {
            const isOwnerError = ownerError(result)
            setFailureKind(isOwnerError ? 'owner' : 'save')
            if (!isOwnerError) setRetryEnabled(next)
            setError(t(isOwnerError ? 'ownerRequired' : 'saveFailed'))
          }
        } catch {
          if (!active.current) return
          setFailureKind('save')
          setRetryEnabled(next)
          setError(t('saveFailed'))
        } finally {
          if (active.current) setBusy(false)
        }
      }, [setDefaultEnabled, t])

      const retry = failureKind === 'save'
        ? () => { void saveDefault(retryEnabled) }
        : () => { void readDefault() }
      const retryLabel = failureKind === 'save' ? t('retrySave') : t('retryLoad')
      const change = () => { void saveDefault(!enabled) }
      const switchDisabled = !ready || loading || busy || failureKind === 'owner'

      return h('div', {
        style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, padding: '16px 0', minWidth: 0 },
      },
      h('div', { style: { minWidth: 0 } },
        h('div', { id: titleId, style: { fontSize: 14, lineHeight: '20px', color: 'var(--dsw-alias-label-primary)' } }, t('title')),
        h('div', { id: hintId, style: { marginTop: 4, fontSize: 12, lineHeight: '18px', color: 'var(--dsw-alias-label-secondary)' } }, t('hint')),
        loading ? h('div', { role: 'status', style: { marginTop: 4, fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, t('loading')) : null,
        busy ? h('div', { role: 'status', style: { marginTop: 4, fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, t('saving')) : null,
        error ? h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' } },
          h('span', { role: 'alert', style: { fontSize: 12, color: 'var(--dsw-alias-state-error-primary)' } }, error),
          failureKind === 'owner' ? null : h('button', {
            type: 'button', disabled: loading || busy, onClick: retry,
            style: { border: 0, padding: 0, background: 'transparent', color: 'var(--dsw-alias-brand-primary)', font: 'inherit', cursor: loading || busy ? 'default' : 'pointer' },
          }, retryLabel),
        ) : null,
      ),
      ready ? h('button', {
        type: 'button',
        role: 'switch',
        'aria-labelledby': titleId,
        'aria-describedby': hintId,
        'aria-checked': enabled,
        disabled: switchDisabled,
        onClick: change,
        style: {
          position: 'relative',
          width: 36,
          height: 20,
          padding: 0,
          flex: '0 0 auto',
          border: '1px solid var(--dsw-alias-border-l1)',
          borderRadius: 999,
          background: enabled ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-bg-layer-2)',
          cursor: switchDisabled ? 'default' : 'pointer',
          opacity: switchDisabled ? 0.55 : 1,
          transition: 'background 140ms ease, opacity 140ms ease',
        },
      }, h('span', {
        'aria-hidden': true,
        style: {
          position: 'absolute',
          top: 2,
          left: enabled ? 18 : 2,
          width: 14,
          height: 14,
          borderRadius: '50%',
          background: 'var(--dsw-alias-bg-base)',
          transition: 'left 140ms ease',
        },
      }),
      ) : null,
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
        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name: 'plugins.bundle.config',
          key: PACKAGE_NAME,
          locale: LOCALE_NAMESPACE,
          inject: () => ({
            getDefaultEnabled,
            setDefaultEnabled,
          }),
        }, DefaultToggleSetting))
      },
    }
  },
})
