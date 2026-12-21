import { MantineProvider } from '@mantine/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import AverageMonthlyGrowthModal from './AverageMonthlyGrowthModal'

const mutate = vi.fn()

vi.mock('../../../../graphql/sdk', () => ({
  sdk: {
    SavingsQuery: vi.fn().mockResolvedValue({
      savingsQuery: [
        {
          id: 'saving-1',
          value: 1000,
          date: '2026-01-01',
          selectedAsAverageMonthlyGrowth: false,
        },
      ],
    }),
  },
}))

vi.mock(
  '../../../../hooks/react-query/monerate/saving/useSelectSavingAsAverageMonthlyGrowthMutation',
  () => ({
    useSelectSavingAsAverageMonthlyGrowthMutation: () => ({ mutate }),
  })
)

describe('AverageMonthlyGrowthModal', () => {
  it('Save does nothing when no saving is selected', async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MantineProvider>
          <AverageMonthlyGrowthModal isOpen onClose={vi.fn()} />
        </MantineProvider>
      </QueryClientProvider>
    )

    await screen.findByRole('radio')
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(mutate).not.toHaveBeenCalled()
  })
})
