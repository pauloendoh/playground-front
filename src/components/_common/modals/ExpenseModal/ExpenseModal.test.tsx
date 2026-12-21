import { MantineProvider } from '@mantine/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { sdk } from '../../../../graphql/sdk'
import { MyExpenseInput } from '../../../../types/domains/monerate/expense/MyExpenseInput'
import ExpenseModal from './ExpenseModal'

vi.mock('../../../../graphql/sdk', () => ({
  sdk: {
    SaveExpenseV2: vi.fn(),
    CategoriesQuery: vi.fn(),
    SalaryQuery: vi.fn(),
  },
}))

vi.mock('../../../../utils/mantine/myNotifications', () => ({
  myNotifications: { success: vi.fn(), error: vi.fn() },
}))

const validExpense = (): MyExpenseInput => ({
  ...new MyExpenseInput(),
  name: 'Coffee',
  value: '10',
})

const renderModal = () => {
  const onClose = vi.fn()
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  render(
    <QueryClientProvider client={queryClient}>
      <MantineProvider>
        <ExpenseModal isOpen initialValue={validExpense()} onClose={onClose} />
      </MantineProvider>
    </QueryClientProvider>
  )

  return { onClose }
}

describe('ExpenseModal', () => {
  beforeEach(() => {
    vi.mocked(sdk.SaveExpenseV2).mockReset()
    vi.mocked(sdk.SaveExpenseV2).mockResolvedValue({
      saveExpenseMutation: { id: '1' },
    } as any)
    vi.mocked(sdk.CategoriesQuery).mockResolvedValue({
      categoriesQuery: [],
    } as any)
    vi.mocked(sdk.SalaryQuery).mockResolvedValue({ salaryQuery: null } as any)
  })

  it('Cancel closes the modal without saving', async () => {
    const { onClose } = renderModal()

    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(sdk.SaveExpenseV2).not.toHaveBeenCalled()
  })

  it('ctrl+enter with a valid form saves the expense', async () => {
    const { onClose } = renderModal()
    await screen.findByRole('button', { name: 'Save' })

    fireEvent.keyDown(document.body, { key: 'Enter', ctrlKey: true })

    await waitFor(() => expect(sdk.SaveExpenseV2).toHaveBeenCalledTimes(1))
    expect(vi.mocked(sdk.SaveExpenseV2).mock.calls[0][0].data).toMatchObject({
      name: 'Coffee',
      value: '10',
    })
    await waitFor(() => expect(onClose).toHaveBeenCalled())
  })
})
