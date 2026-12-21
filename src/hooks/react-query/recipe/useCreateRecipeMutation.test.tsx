import { MantineProvider } from '@mantine/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import RecipesTable from '../../../components/recipes-page/RecipesContent/RecipesTable/RecipesTable'
import { RecipeFragment } from '../../../graphql/generated/graphql'
import { sdk } from '../../../graphql/sdk'
import { MyRecipeInput } from '../../../types/domains/recipe/MyRecipeInput'
import { queryKeys } from '../../../utils/queryKeys'
import { useCreateRecipeMutation } from './useCreateRecipeMutation'

vi.mock('../../../graphql/sdk', () => ({
  sdk: {
    GetRecipesQuery: vi.fn(),
    SaveRecipeMutation: vi.fn(),
  },
}))

vi.mock('../../../utils/mantine/myNotifications', () => ({
  myNotifications: { success: vi.fn(), error: vi.fn() },
}))

const buildRecipe = (partial: Partial<RecipeFragment>): RecipeFragment => ({
  id: '1',
  userId: 'user-1',
  title: 'Recipe',
  description: '',
  rating: null,
  savedPosition: null,
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
  ...partial,
})

let createRecipe: ReturnType<typeof useCreateRecipeMutation>['mutateAsync']

const CreateRecipeHandle = () => {
  createRecipe = useCreateRecipeMutation().mutateAsync
  return null
}

const renderRecipesPage = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  render(
    <QueryClientProvider client={queryClient}>
      <MantineProvider>
        <RecipesTable />
        <CreateRecipeHandle />
      </MantineProvider>
    </QueryClientProvider>,
  )

  return queryClient
}

describe('useCreateRecipeMutation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('keeps the created recipe when an older refetch of the list resolves later', async () => {
    const oldRecipe = buildRecipe({ id: '1', title: 'Old recipe' })
    const newRecipe = buildRecipe({ id: '2', title: 'New recipe' })

    vi.mocked(sdk.GetRecipesQuery).mockResolvedValueOnce({
      getRecipesQuery: [oldRecipe],
    } as Awaited<ReturnType<typeof sdk.GetRecipesQuery>>)

    const queryClient = renderRecipesPage()
    expect(await screen.findByText('Old recipe')).toBeInTheDocument()

    // a refetch starts before the mutation and only resolves after it,
    // with the list as it was before the new recipe was saved
    type RecipesResponse = Awaited<ReturnType<typeof sdk.GetRecipesQuery>>
    let resolveStaleRefetch: (value: RecipesResponse) => void = () => {}
    vi.mocked(sdk.GetRecipesQuery).mockReturnValueOnce(
      new Promise<RecipesResponse>((resolve) => {
        resolveStaleRefetch = resolve
      }),
    )
    act(() => {
      queryClient.refetchQueries(queryKeys.recipes)
    })

    vi.mocked(sdk.SaveRecipeMutation).mockResolvedValueOnce({
      saveRecipeMutation: newRecipe,
    } as Awaited<ReturnType<typeof sdk.SaveRecipeMutation>>)

    await act(async () => {
      await createRecipe(new MyRecipeInput())
    })
    expect(await screen.findByText('New recipe')).toBeInTheDocument()

    await act(async () => {
      resolveStaleRefetch({ getRecipesQuery: [oldRecipe] })
    })
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
    // react-query notifies the components in a setTimeout
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)))

    expect(queryClient.getQueryData(queryKeys.recipes)).toEqual([
      oldRecipe,
      newRecipe,
    ])
    expect(screen.getByText('New recipe')).toBeInTheDocument()
    expect(screen.getByText('Old recipe')).toBeInTheDocument()
    expect(sdk.GetRecipesQuery).toHaveBeenCalledTimes(2)
  })
})
