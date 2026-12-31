const keralaEnquiryId = '1d89a284-be79-4465-b4cd-0ed0a8cf1262'

const existingSales: Readonly<Record<string, { agreedGross?: string; bundledCosts?: readonly string[] }>> = {
  [keralaEnquiryId]: {
    agreedGross: '218831',
    bundledCosts: ['ff16476e-d5e1-4d50-81bf-98b5d70a2ffb', 'e9e81255-a146-41f7-9713-5233bc62f2f4'],
  },
  '3622f268-efc7-4c59-9260-2e785c9c2a33': {},
  '085b1e8b-4d23-4909-8791-0d95fcfc6384': {},
}

export function existingBookingSale(enquiryId: string | undefined) {
  return enquiryId && Object.hasOwn(existingSales, enquiryId) ? existingSales[enquiryId] : undefined
}
