const {test}=require('node:test')
const assert=require('node:assert/strict')
const {valid,createApp}=require('./server')
const {seed}=require('./public/data')
const {ObjectId}=require('mongodb')

test('Örnek paketler ve sıfır stok geçerli',()=>assert.ok(seed.every(valid)))
test('Geçersiz alanlar reddedilir',()=>{
  for(const patch of [{game:'X'},{name:' '},{price:0},{price:2.4},{stock:-1},{stock:'3'}])
    assert.equal(valid({...seed[0],...patch}),false)
})
test('Bellekte örnek koleksiyon ile ürün işlemleri',async()=>{
  const id=new ObjectId()
  let row
  const app=createApp({
    insertOne(p){row={...p,_id:id};return {insertedId:id}},
    find(){return {sort(){return {toArray:()=>row?[row]:[]}}}},
    updateOne(filter,change){assert.ok(filter._id.equals(id));Object.assign(row,change.$set);return {matchedCount:1}},
    deleteOne(filter){assert.ok(filter._id.equals(id));row=null;return {deletedCount:1}}
  })
  // HTTP bağlantısı açmadan Express işlem fonksiyonlarını çağır.
  function run(method,product){
    const route=app.router.stack.find(layer=>layer.route?.methods[method]).route
    return new Promise((resolve,reject)=>{
      route.dispatch({method:method.toUpperCase(),body:product,filter:{_id:id}},
        {status(){return this},json:resolve},reject)
    })
  }
  assert.equal((await run('post',seed[0]))._id,id)
  assert.equal((await run('get')).length,1)
  await run('put',{...seed[0],stock:0})
  assert.equal((await run('get'))[0].stock,0)
  await run('delete')
  assert.equal((await run('get')).length,0)
})
