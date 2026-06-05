declare module 'vuetify/styles'

declare module 'vite-plugin-vuetify' {
  import { Plugin } from 'vite'
  import { Options } from '@vuetify/loader-shared'

  export default function vuetify(options?: Options): Plugin[]
  export const transformAssetUrls: Record<string, string[]>
}
