window.__ModuleLoader__.load({
  id: '@local/dsh-agent-team-default-toggle',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const PACKAGE_NAME = '@local/dsh-agent-team-default-toggle'
    const ENTRY_ID = 'agent-team-default-toggle'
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
        section: 'Agent Teams default',
        title: 'Enable Agent Teams for new sessions',
        hint: 'Saves automatically for new root sessions and ordinary forks. Existing sessions stay unchanged.',
        current: 'To change just one session, open Agent teamwork in the model menu of its root session.',
        on: 'On',
        off: 'Off',
        loading: 'Reading the current default…',
        saving: 'Saving the Agent Teams default…',
        loadFailed: 'Could not read the current default.',
        saveFailed: 'Could not save the Agent Teams default.',
        ownerRequired: 'Only the profile owner can change this setting.',
        retryLoad: 'Reload saved value',
        retrySave: 'Retry save',
      },
      zh: {
        section: '智能体团队默认设置',
        title: '新会话默认开启智能体团队协作',
        hint: '切换后自动保存，只影响之后新建的主会话和普通分叉。已有会话保持原样。',
        current: '只想调整当前会话？请在主会话的模型菜单中选择「智能体团队协作」。',
        on: '已开启',
        off: '已关闭',
        loading: '正在读取当前默认设置…',
        saving: '正在保存智能体团队默认设置…',
        loadFailed: '无法读取当前默认设置。',
        saveFailed: '无法保存智能体团队默认设置。',
        ownerRequired: '只有当前配置的所有者可以更改此设置。',
        retryLoad: '重新读取已保存的设置',
        retrySave: '重试保存',
      },
    }

    // The settings dialog can cover an already mounted plugin detail page.
    // Both surfaces share the confirmed value and a single in-flight request.
    function createPreference(remote) {
      let snapshot = { phase: 'idle', enabled: undefined }
      const listeners = new Set()
      const publish = state => {
        snapshot = state
        for (const listener of listeners) listener()
      }
      const request = async next => {
        const { phase, enabled } = snapshot
        if (phase === 'loading' || phase === 'saving') return
        const writing = typeof next === 'boolean'
        if (writing && (enabled === undefined || phase === 'ownerRequired')) return
        publish({ phase: writing ? 'saving' : 'loading', enabled })
        let result
        try {
          result = writing ? await remote.setDefaultEnabled(next) : await remote.getDefaultEnabled()
        } catch (error) {
          result = { ok: false, error }
        }
        if (result?.ok && typeof result.value === 'boolean') {
          publish({ phase: 'ready', enabled: result.value })
          return
        }
        const code = result?.error?.code
        const denied = code === 'agent-team-default-toggle/owner-required' || code === 'remote-access/denied'
        publish({
          phase: denied ? 'ownerRequired' : writing ? 'saveFailed' : 'loadFailed',
          enabled: writing ? enabled : undefined,
          retry: next,
        })
      }
      return {
        getSnapshot: () => snapshot,
        subscribe(listener) {
          listeners.add(listener)
          return () => listeners.delete(listener)
        },
        request,
      }
    }

    function DefaultToggleSetting({ t, preference }) {
      const { phase, enabled, retry } = React.useSyncExternalStore(preference.subscribe, preference.getSnapshot)
      React.useEffect(() => { void preference.request() }, [preference])
      const titleId = React.useId()
      const hintId = React.useId()
      const loading = phase === 'idle' || phase === 'loading'
      const busy = phase === 'saving'
      const denied = phase === 'ownerRequired'
      const failed = denied || phase === 'saveFailed' || phase === 'loadFailed'
      const switchDisabled = loading || busy || denied

      return h('div', {
        style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, padding: '16px 0', minWidth: 0 },
      },
      h('div', { style: { minWidth: 0 } },
        h('div', { id: titleId, style: { fontSize: 14, lineHeight: '20px', color: 'var(--dsw-alias-label-primary)' } }, t('title')),
        h('div', { id: hintId, style: { marginTop: 4, fontSize: 12, lineHeight: '18px', color: 'var(--dsw-alias-label-secondary)' } }, t('hint')),
        loading ? h('div', { role: 'status', style: { marginTop: 4, fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, t('loading')) : null,
        busy ? h('div', { role: 'status', style: { marginTop: 4, fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, t('saving')) : null,
        failed ? h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' } },
          h('span', { role: 'alert', style: { fontSize: 12, color: 'var(--dsw-alias-state-error-primary)' } }, t(phase)),
          denied ? null : h('button', {
            type: 'button', onClick: () => { void preference.request(retry) },
            style: { border: 0, padding: 0, background: 'transparent', color: 'var(--dsw-alias-brand-primary)', font: 'inherit', cursor: 'pointer' },
          }, t(phase === 'saveFailed' ? 'retrySave' : 'retryLoad')),
        ) : null,
      ),
      enabled === undefined ? null : h('div', {
        style: { display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 },
      },
      h('span', { 'aria-hidden': true, style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, t(enabled ? 'on' : 'off')),
      h('button', {
        type: 'button',
        role: 'switch',
        'aria-labelledby': titleId,
        'aria-describedby': hintId,
        'aria-checked': enabled,
        disabled: switchDisabled,
        onClick: () => { void preference.request(!enabled) },
        style: {
          position: 'relative',
          width: 36,
          height: 20,
          padding: 0,
          flex: '0 0 auto',
          border: '1px solid var(--dsw-alias-border-l1)',
          borderRadius: 999,
          background: enabled ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-state-idle-primary)',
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
      }))))
    }

    function SettingsPage(props) {
      return h('section', { style: { minWidth: 0, padding: '8px 0', color: 'var(--dsw-alias-label-primary)' } },
        h('h2', { style: { fontSize: 18, lineHeight: '28px', fontWeight: 500, margin: '0 0 24px' } }, props.t('section')),
        h('div', { style: {
          padding: '0 16px', border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 14,
          background: 'var(--dsw-alias-bg-layer-1)',
        } }, h(DefaultToggleSetting, props)),
        h('p', { style: { fontSize: 13, lineHeight: '20px', margin: '12px 0', color: 'var(--dsw-alias-label-secondary)' } }, props.t('current')),
      )
    }

    function TeamIcon({ size }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', 'aria-hidden': true,
      },
      h('circle', { cx: 9, cy: 8, r: 3.5 }),
      h('path', { d: 'M2.5 20v-1a6.5 5 0 0 1 13 0v1M15 4.5a3.5 3.5 0 0 1 0 7M17 14.5q4.5 1 4.5 5.5' }))
    }

    return {
      name: PACKAGE_NAME,
      inject: ['remote', 'slots', 'locale'],
      async apply(ctx) {
        const disposeRemote = await ctx.remote.$mount({ package: PACKAGE_NAME, descriptors })
        ctx.effect(() => disposeRemote, 'agent-team-default-toggle: Remote client')
        ctx.effect(() => ctx.locale.register(LOCALE_NAMESPACE, dictionaries), 'agent-team-default-toggle: locales')

        const t = ctx.locale.bind(LOCALE_NAMESPACE)
        const preference = createPreference(ctx.get(`remote.${SERVICE_KEY}`))
        const fields = { locale: LOCALE_NAMESPACE, inject: () => ({ preference }) }
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          ...fields, name: 'settings.section', id: ENTRY_ID, order: 3, label: () => t('section'),
        }, SettingsPage))
        ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
          name: 'settings.section.icon', id: ENTRY_ID,
        }, TeamIcon))
        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          ...fields, name: 'plugins.bundle.config', key: PACKAGE_NAME,
        }, DefaultToggleSetting))
        ctx.slots.inject('plugins.row.config', () => ctx.slots.register({
          ...fields, name: 'plugins.row.config', key: `${PACKAGE_NAME}#${ENTRY_ID}`,
        }, props => props.view === 'summary' ? props.t('title') : h(DefaultToggleSetting, props)))
      },
    }
  },
})
