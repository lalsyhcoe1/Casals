
const express = require('express');
const fetch = require('node-fetch');
const { URL } = require('url');

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req,res,next)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  next();
});

function extractM3U8(html, baseUrl){
  let m = html.match(/https?:\/\/[^"'<>]+\.m3u8/);
  if(m) return m[0];
  m = html.match(/["']([^"'<>]+\.m3u8)["']/);
  if(m){
    try { return new URL(m[1], baseUrl).toString(); } catch(e){}
  }
  return null;
}

app.get('/api/scrape-m3u8', async (req,res)=>{
  const pageUrl=req.query.url;
  if(!pageUrl) return res.status(400).json({error:'Missing url'});
  let parsed;
  try{ parsed=new URL(pageUrl);}catch(e){return res.status(400).json({error:'Invalid URL'});}
  try{
    const r=await fetch(pageUrl,{headers:{'User-Agent':'Mozilla/5.0'}});
    if(!r.ok) return res.status(502).json({error:'fetch fail',status:r.status});
    const html=await r.text();
    const m3u8=extractM3U8(html, parsed.origin+parsed.pathname);
    if(!m3u8) return res.status(404).json({error:'No m3u8'});
    res.json({m3u8, sourcePage:pageUrl});
  }catch(err){
    res.status(500).json({error:String(err)});
  }
});

app.listen(PORT, ()=>console.log("Running "+PORT));
