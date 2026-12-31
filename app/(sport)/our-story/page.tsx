import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/our-story/page'

export const metadata = publicMetadata('/our-story', String(content.title), String(content.description))

export { default } from '@/app/candy-preview/our-story/page'
