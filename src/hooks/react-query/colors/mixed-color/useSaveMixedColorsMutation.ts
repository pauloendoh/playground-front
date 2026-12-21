import { useMutation } from '@tanstack/react-query'
import { upsert } from 'endoh-utils'
import gql from 'graphql-tag'
import { MixedColorFragment } from '../../../../graphql/generated/graphql'
import { sdk } from '../../../../graphql/sdk'
import { MyMixedColorInput } from '../../../../types/domains/colors/mixed-color/MyMixedColorInput'
import { queryKeys } from '../../../../utils/queryKeys'
import { useSetQueryDataSafely } from '../../useSetQueryDataSafely'

gql`
  mutation SaveMixedColorMutation($data: MixedColorInput!) {
    saveMixedColorMutation(data: $data) {
      ...MixedColor
    }
  }
`

export const useSaveMixedColorMutation = () => {
  const setQueryDataSafely = useSetQueryDataSafely()

  return useMutation(
    async (data: MyMixedColorInput) => {
      const clearData = data
      // plainToClass(MyMixedColorInput, data, {
      //   strategy: 'excludeAll',
      // })
      return sdk
        .SaveMixedColorMutation({
          data: {
            ...clearData,
          },
        })
        .then((res) => res.saveMixedColorMutation)
    },
    {
      onSuccess: async (saved) => {
        // myNotifications.success('MixedColor saved!')
        if (!saved) return
        await setQueryDataSafely<MixedColorFragment[]>(
          queryKeys.mixedColors,
          (curr) => upsert(curr, saved, (currItem) => currItem.id === saved.id)
        )
      },
    }
  )
}
