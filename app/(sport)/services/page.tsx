import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/services/page'

export const metadata = publicMetadata('/services', String(content.title), String(content.description))

export { default } from '@/app/candy-preview/services/page'
