import { Button, Flex } from '@mantine/core'
import { useHotkeys } from '@mantine/hooks'

interface Props {
  submitButtonId?: string
  isLoading?: boolean
  disabled?: boolean
  /** Shows Save before Cancel. Default: Cancel first. */
  saveFirst?: boolean
  onSave?: () => void
  onCancel?: () => void
  onEnabledAndCtrlEnter?: () => void
  onEnableAndCtrlS?: () => void
}

const CancelSaveButtons = (props: Props) => {
  useHotkeys(
    [
      [
        'ctrl+enter',
        () => {
          if (
            !props.disabled &&
            !props.isLoading &&
            props.onEnabledAndCtrlEnter
          ) {
            props.onEnabledAndCtrlEnter()
          }
        },
      ],
      [
        'ctrl+s',
        (e) => {
          e.preventDefault()
          if (!props.disabled && !props.isLoading && props.onEnableAndCtrlS) {
            props.onEnableAndCtrlS()
          }
        },
      ],
    ],
    ['input', 'select', 'textarea']
  )

  const cancelButton = (
    <Button onClick={props.onCancel} variant="subtle">
      Cancel
    </Button>
  )

  const saveButton = (
    <Button
      loading={props.isLoading}
      type="submit"
      id={props.submitButtonId}
      disabled={props.disabled}
      styles={(theme) => ({
        label: {
          color: theme.colors.dark[0],
        },
      })}
      onClick={props.onSave}
    >
      Save
    </Button>
  )

  return (
    <Flex gap={8}>
      {props.saveFirst ? (
        <>
          {saveButton}
          {cancelButton}
        </>
      ) : (
        <>
          {cancelButton}
          {saveButton}
        </>
      )}
    </Flex>
  )
}

export default CancelSaveButtons
