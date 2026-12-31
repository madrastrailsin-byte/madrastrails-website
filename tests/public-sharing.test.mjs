import test from 'node:test'
import assert from 'node:assert/strict'
import { publicItinerarySchema } from '../lib/team/publicItineraryValidation.ts'

test('published customer fields survive but extra private fields are stripped at each level', () => {
  const hidden = 'SYNTHETIC-PRIVATE'
  const payload = {
    title:'Synthetic trip', introduction:'Test', heroImageUrl:'', customerName:'Fixture',
    reference:'TEST', destination:'Sample', travelDate:'2027-01-01', days:[],
    inclusions:[], exclusions:[], importantNotes:'', changesMade:'', validityDate:'',
    staffNotes:hidden, identityDocument:hidden,
    options:[{name:'Sample',hotels:[],supplier:hidden,prices:{
      totalWithFlights:200,totalWithoutFlights:100,perPerson:[],margin:hidden,
    }}],
  }
  const published = publicItinerarySchema.parse(payload)
  assert.equal(published.options[0].prices.totalWithFlights,200)
  assert.equal(published.title,payload.title)
  assert.equal(JSON.stringify(published).includes(hidden),false)
  assert.equal(publicItinerarySchema.safeParse({...payload,options:null}).success,false)
})
