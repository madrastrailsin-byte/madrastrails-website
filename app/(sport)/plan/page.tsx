import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/plan/page'

export const metadata = publicMetadata('/plan', String(content.title), String(content.description))

export { default } from '@/app/candy-preview/plan/page'
