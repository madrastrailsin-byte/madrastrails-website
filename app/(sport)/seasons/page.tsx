import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/seasons/page'

export const metadata = publicMetadata('/seasons', String(content.title), String(content.description))

export { default } from '@/app/candy-preview/seasons/page'
