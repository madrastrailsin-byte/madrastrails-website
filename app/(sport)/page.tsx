import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/page'

export const metadata = publicMetadata('/', String(content.title), String(content.description))

export { default } from '@/app/candy-preview/page'
