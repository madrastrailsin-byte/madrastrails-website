import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/travel-desk/page'

export const metadata = publicMetadata('/travel-desk', String(content.title), String(content.description))

export { default } from '@/app/candy-preview/travel-desk/page'
