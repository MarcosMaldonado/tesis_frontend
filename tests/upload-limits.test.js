import test from 'node:test'
import assert from 'node:assert/strict'
import {MAX_UPLOAD_BYTES,validateUploads} from '../src/lib/upload-limits.js'

const image=size=>({name:'foto.jpg',type:'image/jpeg',size})
test('photos up to and including 5 MiB are accepted',()=>{
  for(const size of [2*1024*1024+1,4*1024*1024,MAX_UPLOAD_BYTES])assert.equal(validateUploads([image(size)]),'')
})
test('a byte over 5 MiB is rejected with an actionable error',()=>{
  assert.match(validateUploads([image(MAX_UPLOAD_BYTES+1)]),/5 MB/)
})
test('five files are allowed and six are rejected; remaining capacity is respected',()=>{
  assert.equal(validateUploads(Array.from({length:5},()=>image(100))),'')
  assert.match(validateUploads(Array.from({length:6},()=>image(100))),/hasta 5/)
  assert.match(validateUploads([image(100),image(100)],{photosOnly:true,maxCount:1}),/hasta 1/)
})
test('documents and image-only forms retain their format restrictions',()=>{
  const pdf={name:'documento.pdf',type:'application/pdf',size:100}
  assert.equal(validateUploads([pdf]),'')
  assert.match(validateUploads([pdf],{photosOnly:true}),/JPG, PNG o WebP/)
  assert.match(validateUploads([{name:'x.svg',type:'image/svg+xml',size:10}]),/PDF/)
  assert.match(validateUploads([{name:'x.heic',type:'image/heic',size:10}]),/PDF/)
})
