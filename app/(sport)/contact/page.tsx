import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/contact/page'

export const metadata = publicMetadata('/contact', String(content.title), String(content.description))

export { default } from '@/app/candy-preview/contact/page'
