import { useMutation } from '@tanstack/react-query'
import { upsert } from 'endoh-utils'
import gql from 'graphql-tag'
import { RecipeFragment } from '../../../graphql/generated/graphql'
import { sdk } from '../../../graphql/sdk'
import { MyRecipeInput } from '../../../types/domains/recipe/MyRecipeInput'
import { myNotifications } from '../../../utils/mantine/myNotifications'
import { queryKeys } from '../../../utils/queryKeys'
import { useSetQueryDataSafely } from '../useSetQueryDataSafely'

gql`
  mutation SaveRecipeMutation($data: RecipeInput!) {
    saveRecipeMutation(data: $data) {
      ...Recipe
    }
  }
`

export const useCreateRecipeMutation = () => {
  const setQueryDataSafely = useSetQueryDataSafely()

  return useMutation(
    async (data: MyRecipeInput) => {
      return sdk
        .SaveRecipeMutation({
          data,
        })
        .then((res) => res.saveRecipeMutation)
    },
    {
      onSuccess: async (saved) => {
        myNotifications.success('Recipe saved!')
        if (!saved) return

        await setQueryDataSafely<RecipeFragment[]>(queryKeys.recipes, (curr) =>
          upsert(curr, saved, (currItem) => currItem.id === saved.id)
        )
      },
    }
  )
}
