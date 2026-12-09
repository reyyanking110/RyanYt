import { NextResponse } from 'next/server'

const stopWords = new Set(['about','above','after','again','along','also','been','being','between','could','from','have','into','more','most','other','should','some','than','that','their','there','these','this','through','under','using','video','what','when','where','which','while','with','your','you','guide','beginner','tips'])
function words(input:string){return [...new Set((input.toLowerCase().match(/[a-z0-9]{3,}/g)||[]).filter(w=>!stopWords.has(w)))].slice(0,12)}
export async function POST(req:Request){
 try {
  const body=await req.json(); const topic=typeof body.topic==='string'?body.topic.trim().replace(/\s+/g,' '):''
  if(topic.length<5||topic.length>500)return NextResponse.json({error:'Enter a topic between 5 and 500 characters.'},{status:400})
  const keywords=words(topic); const focus=keywords.slice(0,3).join(' ')
  const title=(focus?`${focus.charAt(0).toUpperCase()}${focus.slice(1)}`:topic).slice(0,75)
  const tags=[...new Set([...keywords, 'youtube', 'creator tips'])].slice(0,10)
  const hashtags=keywords.slice(0,3).map(w=>'#'+w.replace(/[^a-z0-9]/g,''))
  return NextResponse.json({title:`${title} | A Practical Guide`,description:`In this video, we explore ${topic}.\n\nThis is a draft description. Add your own details, links, sources and any relevant disclosures before publishing.`,tags,hashtags,notice:'Generated using local keyword rules. These are suggestions, not AI-verified claims or performance predictions.'},{headers:{'Cache-Control':'no-store'}})
 }catch{return NextResponse.json({error:'Invalid request. Please try again.'},{status:400})}
}
