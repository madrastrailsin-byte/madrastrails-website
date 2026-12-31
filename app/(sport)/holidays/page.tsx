import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/holidays/page'

export const metadata = publicMetadata('/holidays', String(content.title), String(content.description))

export { default } from '@/app/candy-preview/holidays/page'
