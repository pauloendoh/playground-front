import { QueryKey, Updater, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'

// Writes to a query's cache without being overwritten by an older response:
// cancels in-flight fetches of the query before calling setQueryData.
// If the cache is still empty (e.g. its first load is in flight), it refetches
// the query instead, so the list doesn't end up with only the updated item.
export const useSetQueryDataSafely = () => {
  const queryClient = useQueryClient()

  return useCallback(
    async <T>(
      queryKey: QueryKey,
      updater: Updater<T | undefined, T | undefined>
    ) => {
      if (queryClient.getQueryData<T>(queryKey) === undefined) {
        // not awaited, so the mutation doesn't wait for the refetch
        queryClient.invalidateQueries(queryKey, { exact: true })
        return
      }

      await queryClient.cancelQueries(queryKey)

      queryClient.setQueryData<T>(queryKey, updater)
    },
    [queryClient]
  )
}
