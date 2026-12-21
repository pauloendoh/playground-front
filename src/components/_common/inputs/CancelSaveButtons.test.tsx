import { MantineProvider } from '@mantine/core'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import CancelSaveButtons from './CancelSaveButtons'

type Props = React.ComponentProps<typeof CancelSaveButtons>

const renderInForm = (props: Props) => {
  const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())

  render(
    <MantineProvider>
      <form onSubmit={onSubmit}>
        <CancelSaveButtons {...props} />
      </form>
    </MantineProvider>
  )

  return { onSubmit }
}

const buttonLabels = () =>
  screen.getAllByRole('button').map((button) => button.textContent)

const pressCtrl = (key: string) =>
  fireEvent.keyDown(document.body, { key, ctrlKey: true })

describe('CancelSaveButtons', () => {
  it('shows Cancel then Save by default', () => {
    renderInForm({})
    expect(buttonLabels()).toEqual(['Cancel', 'Save'])
  })

  it('shows Save then Cancel with saveFirst', () => {
    renderInForm({ saveFirst: true })
    expect(buttonLabels()).toEqual(['Save', 'Cancel'])
  })

  it('Cancel calls onCancel without submitting; Save submits', () => {
    const onCancel = vi.fn()
    const onSave = vi.fn()
    const { onSubmit } = renderInForm({ onCancel, onSave })

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onSubmit).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('ctrl+enter and ctrl+s call their handlers when enabled', () => {
    const onEnabledAndCtrlEnter = vi.fn()
    const onEnableAndCtrlS = vi.fn()
    renderInForm({ onEnabledAndCtrlEnter, onEnableAndCtrlS })

    pressCtrl('Enter')
    pressCtrl('s')

    expect(onEnabledAndCtrlEnter).toHaveBeenCalledTimes(1)
    expect(onEnableAndCtrlS).toHaveBeenCalledTimes(1)
  })

  it.each([{ disabled: true }, { isLoading: true }])(
    'hotkeys do nothing when %o',
    (state) => {
      const onEnabledAndCtrlEnter = vi.fn()
      const onEnableAndCtrlS = vi.fn()
      renderInForm({ ...state, onEnabledAndCtrlEnter, onEnableAndCtrlS })

      pressCtrl('Enter')
      pressCtrl('s')

      expect(onEnabledAndCtrlEnter).not.toHaveBeenCalled()
      expect(onEnableAndCtrlS).not.toHaveBeenCalled()
    }
  )
})
