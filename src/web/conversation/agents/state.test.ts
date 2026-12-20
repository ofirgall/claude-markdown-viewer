// @vitest-environment jsdom
// subagent-view 8.4: one overlay and one right panel at a time; resetAgentsUi empties every store.
import { describe, expect, it } from 'vitest'
import { agentViewOpen, filesPinned, openFile, setEmbedded, setFilesPinned, setOpenFile, setSearchOpen, searchOpen, setToolOpen, isToolOpen } from '../ui'
import { reviewOpen, setReviewOpenSignal } from '../review/state'
import {
  agentOpen, agentsListOpen, confirming, isRawOpen, isRowOpen, isRunOpen, openAgentView, popAgentView, pushAgentView, resetAgentsUi,
  setAgentsListOpen, setConfirming, setRawOpen, setRowOpen, setRunOpen, setStopRequest, showEarlierSteps, windowStart, fixWindow, stopRequest,
  viewAgent, viewStack, STEP_WINDOW,
} from './state'

setEmbedded(true) // no history in the test's environment

describe('one overlay at a time', () => {
  it('opening the agent view closes the file view, the review and search', () => {
    setOpenFile('/w/a.md')
    setReviewOpenSignal({ scope: 's' })
    setSearchOpen(true)
    openAgentView('a1')
    expect(agentOpen()).toBe(true)
    expect(agentViewOpen()).toBe(true)
    expect(openFile()).toBe(null)
    expect(reviewOpen()).toBe(null)
    expect(searchOpen()).toBe(false)
    resetAgentsUi()
  })
  it('a nested agent stacks with its parent\'s scroll; back restores it, then closes', () => {
    openAgentView('a1')
    pushAgentView('a2', 340)
    expect(viewAgent()).toBe('a2')
    expect(viewStack().map(e => e.agent)).toEqual(['a1', 'a2'])
    expect(popAgentView()).toBe(340)
    expect(viewAgent()).toBe('a1')
    expect(popAgentView()).toBe(null)
    expect(agentOpen()).toBe(false)
    expect(agentViewOpen()).toBe(false)
  })
})

describe('one right panel at a time', () => {
  it('pinning the agents list unpins the files panel, and the reverse', async () => {
    setFilesPinned(true)
    setAgentsListOpen(true)
    expect(agentsListOpen()).toBe(true)
    expect(filesPinned()).toBe(false)
    setFilesPinned(true)
    await Promise.resolve()
    expect(agentsListOpen()).toBe(false)
    setFilesPinned(false)
  })
})

describe('resetAgentsUi', () => {
  it('leaves every store empty', () => {
    setRowOpen('c1', true)
    setRawOpen('c1', true)
    setRunOpen('a1', 1, true)
    fixWindow('a1', 1, 100)
    showEarlierSteps('a1', 1, 100)
    openAgentView('a1')
    setAgentsListOpen(true)
    setConfirming({ agent: 'a1', opener: null })
    setStopRequest('a1', 'sending')
    setToolOpen('c:x', true) // not the agents': untouched by resetAgentsUi
    expect(windowStart('a1', 1, 100)).toBe(100 - 2 * STEP_WINDOW)
    expect(windowStart('a1', 1, 130)).toBe(100 - 2 * STEP_WINDOW) // steps arriving later do not move it
    resetAgentsUi()
    expect(isRowOpen('c1')).toBe(false)
    expect(isRawOpen('c1')).toBe(false)
    expect(isRunOpen('a1', 1, false)).toBe(false)
    expect(windowStart('a1', 1, 100)).toBe(100 - STEP_WINDOW)
    expect(agentOpen()).toBe(false)
    expect(agentsListOpen()).toBe(false)
    expect(confirming()).toBe(null)
    expect(stopRequest('a1')).toBeUndefined()
    expect(isToolOpen('c:x')).toBe(true)
  })
  it('an agent row is not opened by expand-all (its own store)', () => {
    expect(isRowOpen('c9')).toBe(false)
  })
})
