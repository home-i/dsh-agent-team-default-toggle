import { Service } from '@deepseek-ai/cordis'
import { RemoteError, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol'

const PACKAGE_NAME = '@local/dsh-agent-team-default-toggle'
const SERVICE_KEY = 'agentTeamDefaultToggle'
const TEAM_PACKAGE = '@deepseek-ai/dsh-agent-team'
const TEAM_ENTRY_ID = 'agent-team'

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

/** Strict Host/Client contract for the two profile-default operations. */
export const invocations = [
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

const contribution = {
  package: PACKAGE_NAME,
  face: 'host',
  schemas: [],
  model: { services: [], events: [], objects: [] },
  invocations,
}

/** Host operations behind this bundle's Agent Teams default configuration page. */
export default class AgentTeamDefaultToggle extends TypertRemoteService {
  static inject = ['configEditor', 'typert']

  constructor(ctx) {
    super(ctx, SERVICE_KEY)
  }

  [Service.init]() {
    this.ctx.effect(() => this.ctx.typert.register(contribution), 'agent-team-default-toggle: Remote contract')
  }

  assertOwner() {
    if (this.ctx.invocation?.peer.principal.kind === 'owner') return
    throw new RemoteError(
      'agent-team-default-toggle/owner-required',
      'Only the profile owner can change the Agent Teams default.',
      {},
    )
  }

  teamEntry() {
    const entry = this.ctx.configEditor.entries().find(candidate =>
      candidate.options.id === TEAM_ENTRY_ID && candidate.options.name === TEAM_PACKAGE)
    if (entry === undefined) {
      throw new Error('The active profile does not expose an editable Agent Teams row.')
    }
    return entry
  }

  getDefaultEnabled() {
    this.assertOwner()
    return this.teamEntry().options.config?.defaultEnabled === true
  }

  async setDefaultEnabled(enabled) {
    this.assertOwner()
    if (typeof enabled !== 'boolean') throw new TypeError('Expected a boolean value')

    const entry = this.teamEntry()
    if ((entry.options.config?.defaultEnabled === true) === enabled) return enabled

    await this.ctx.configEditor.editRow(entry, current => ({
      ...current,
      defaultEnabled: enabled,
    }))
    return enabled
  }
}
