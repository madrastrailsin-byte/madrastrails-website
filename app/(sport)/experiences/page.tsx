import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/experiences/page'

export const metadata = publicMetadata('/experiences', String(content.title), String(content.description))

export { default } from '@/app/candy-preview/experiences/page'
