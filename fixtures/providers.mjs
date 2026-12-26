// Only loaded by integration tests. No outbound requests leave this process.
globalThis.fetch=async(url,options)=>{
 const body=JSON.parse(options.body)
 const brevo=url==='https://api.brevo.com/v3/smtp/email'
 if(brevo||url==='https://api.resend.com/emails'){
  const recipient=brevo?body.to[0].email:body.to[0]
  if(recipient==='timeout@example.org')throw Error('timeout')
  if(recipient==='blocked@example.org')return new Response(null,{status:403})
  if(recipient==='empty@example.org')return Response.json({})
  const text=brevo?body.textContent:body.text
  const html=brevo?body.htmlContent:body.html
  const link=text.split('\n\n')[2]
  if(brevo && (options.headers['api-key']!=='dummy'||body.sender.email!=='demo@example.org'))throw Error('bad configuration')
  if(!link.startsWith('https://prefix.example/r/')||!html.includes(link)||/Hidden Company|Engineer|reader@example.org/.test(text+html))throw Error('unexpected content')
  return Response.json(brevo?{messageId:'test-message'}:{id:'test-id'})
 }
 if(url!=='https://api.groq.com/openai/v1/chat/completions')throw Error('unexpected URL')
 if(body.messages[1].content==='timeout')throw Error('timeout')
 const lines=[{model:'GPT-6 Luna',task:'Chat',quality:'Good enough',requests:40000,
  input:100,output:20,prefix:0,delay:0,inferred:['input','output']}]
 const text=body.messages[1].content==='invalid'?'{}':JSON.stringify({lines})
 return Response.json({choices:[{finish_reason:'stop',message:{content:text}}]})
}
