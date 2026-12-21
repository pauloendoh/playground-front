import { MantineThemeOverride } from '@mantine/core'

// No Helvetica: on Linux it can resolve to bitmap fonts Chrome renders invisible
const fontFamily =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, "Noto Sans", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"'

export const myTheme: MantineThemeOverride = {
  fontFamily,
  headings: { fontFamily },
  primaryColor: 'primary',
  colors: {
    primary: [
      '#F5F9F7',
      '#E8F4F1',
      '#D6ECE7',
      '#BFE4D9',
      '#A5D9C7',
      '#87CCB2',
      '#65BC9A',
      '#65BC9A',
      '#3DAC8D',
      '#3DAC8D',
    ],

    secondary: [
      '#E1DEF6',
      '#D8CDF1',
      '#D2BDEC',
      '#CEADE7',
      '#CE9EE1',
      '#D08EDB',
      '#D57FD5',
      '#CF71C2',
      '#C862AC',
      '#C862AC',
    ],
    dark: [
      'white',
      '#d9d9d9',
      '#afafaf',
      '#6F6F6F',
      '#4D4D4D',
      '#2B2B2B',
      '#262626',
      '#202020',
      '#161616',
      '#1B1B1B',
    ],
  },
}
