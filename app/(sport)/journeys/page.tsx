import { publicMetadata } from '@/lib/publicMetadata'
import { metadata as content } from '@/app/candy-preview/journeys/page'

export const metadata = publicMetadata('/journeys', String(content.title), String(content.description))

export { default } from '@/app/candy-preview/journeys/page'
