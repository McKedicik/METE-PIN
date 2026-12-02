const express = require('express')
const {MongoClient, ObjectId} = require('mongodb')
const {games,seed} = require('./public/data')

// Fiyatları tam sayı olarak kuruş cinsinden tutuyoruz.
function valid(p) {
  return !!p && games.includes(p.game) && typeof p.name==='string'
    && p.name.trim().length>0 && p.name.length<=40
    && Number.isInteger(p.price) && p.price>0 && p.price<=99999999
    && Number.isInteger(p.stock) && p.stock>=0 && p.stock<=99999
}

function createApp(products) {
  const app = express()
  app.use((req,res,next)=>{
    if (!['localhost','127.0.0.1'].includes(req.hostname)) return res.sendStatus(403)
    next()
  })
  app.use(express.static(__dirname+'/public'))
  app.use(express.json({limit:'4kb'}))
  const path='/api/products'
  app.param('id',(req,res,next,id)=>{
    if(!ObjectId.isValid(id)) return res.status(400).json({error:'Geçersiz ürün kimliği.'})
    req.filter={_id:new ObjectId(id)}
    next()
  })
  function check(req,res,next){
    if(!valid(req.body)) return res.status(400).json({error:'Ürün adı, oyun, fiyat ve stok alanlarını kontrol et.'})
    const {game,name,price,stock}=req.body
    req.product={game,name:name.trim(),price,stock}
    next()
  }
  app.get(path,async(req,res)=>{
    res.json(await products.find().sort({_id:-1}).toArray())
  })
  app.post(path,check,async(req,res)=>{
    const result=await products.insertOne(req.product)
    res.status(201).json({_id:result.insertedId,...req.product})
  })
  app.put(path+'/:id',check,async(req,res)=>{
    const result=await products.updateOne(req.filter,{$set:req.product})
    if(!result.matchedCount) return res.status(404).json({error:'Ürün bulunamadı. Sayfayı yenile.'})
    res.json({...req.filter,...req.product})
  })
  app.delete(path+'/:id',async(req,res)=>{
    const result=await products.deleteOne(req.filter)
    if(!result.deletedCount) return res.status(404).json({error:'Ürün bulunamadı. Sayfayı yenile.'})
    res.json({ok:true})
  })
  app.use((err,req,res,next)=>{
    console.error(err.message)
    res.status(err.status||500).json({error:'İşlem tamamlanamadı. Verileri ve bağlantıyı kontrol et.'})
  })
  return app
}

async function start(){
  const client=new MongoClient('mongodb://127.0.0.1:27017',{serverSelectionTimeoutMS:5000})
  await client.connect()
  const db=client.db('mete_pin_demo')
  const products=db.collection('products')
  // Son ürün silinse bile sonraki açılışta örnekleri geri yükleme.
  if(!await db.listCollections({name:'products'}).hasNext()){
    await products.insertMany([...seed].reverse())
  }
  createApp(products).listen(3000,'127.0.0.1',err=>{
    if(err){console.error('3000 numaralı portu kontrol et.',err.message);process.exit(1)}
    console.log('METE-PIN hazır → http://127.0.0.1:3000')
  })
}
module.exports={valid,createApp}
if(require.main===module) start().catch(err=>{
  console.error('MongoDB hizmetini kontrol et.',err.message)
  process.exit(1)
})
