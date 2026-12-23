export const MAX_UPLOAD_BYTES=5*1024*1024
export const MAX_ATTACHMENTS=5
const photoTypes=['image/jpeg','image/png','image/webp']

export function validateUploads(files,{photosOnly=false,maxCount=MAX_ATTACHMENTS}={}){
  if(files.length>maxCount)return `Podés adjuntar hasta ${maxCount} ${photosOnly?'fotos':'archivos'}.`
  if(files.some(file=>file.size>MAX_UPLOAD_BYTES))return 'Cada archivo puede pesar hasta 5 MB. Elegí otro o continuá explícitamente sin adjuntos.'
  const allowed=photosOnly?photoTypes:[...photoTypes,'application/pdf']
  if(files.some(file=>!allowed.includes(file.type)))return photosOnly?'Elegí fotos JPG, PNG o WebP.':'Elegí archivos JPG, PNG, WebP o PDF.'
  return ''
}
