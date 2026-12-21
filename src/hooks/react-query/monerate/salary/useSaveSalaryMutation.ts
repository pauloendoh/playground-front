import { useMutation } from '@tanstack/react-query'
import gql from 'graphql-tag'
import { SalaryFragment } from '../../../../graphql/generated/graphql'
import { sdk } from '../../../../graphql/sdk'
import { MySalaryValidInput } from '../../../../types/domains/monerate/salary/MySalaryValidInput'
import { myNotifications } from '../../../../utils/mantine/myNotifications'
import { queryKeys } from '../../../../utils/queryKeys'
import { useSetQueryDataSafely } from '../../useSetQueryDataSafely'

gql`
  mutation SaveSalaryMutation($data: SalaryValidInput!) {
    saveSalaryMutation(data: $data) {
      ...Salary
    }
  }
`

export const useSaveSalaryMutation = () => {
  const setQueryDataSafely = useSetQueryDataSafely()

  return useMutation(
    async (data: MySalaryValidInput) => {
      return sdk
        .SaveSalaryMutation({
          data: {
            ...data,
            value: data.value,
          },
        })
        .then((res) => res.saveSalaryMutation)
    },
    {
      onSuccess: async (saved, sent) => {
        myNotifications.success('Salary saved!')

        if (!saved) return
        await setQueryDataSafely<SalaryFragment>(queryKeys.salary, saved)
      },
    }
  )
}
