const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']})
try{
const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:1280,height:780}})
page.setDefaultTimeout(7000)
page.on('pageerror',console.log)
const url=process.env.VAULT_URL || 'http://localhost:3000/'
const failures=[]
page.on('response',res=>{if(res.status()>=400)failures.push(res.status()+' '+res.url())})
page.on('pageerror',error=>failures.push(error.message))
await page.goto(url)
await page.click('#sound')
assert.equal(await page.textContent('#state'),'Sound on')
const seen=new Set(),counts=[5,5,3,5,5,2]
for(let i=0;i<6;i++){
 await page.locator('nav button').nth(i).click()
 await page.waitForTimeout(180)
 if(i)await page.screenshot({path:'scratch/intro'+i+'.jpg'})
 for(let j=0;j<counts[i];j++){
 if(j)await page.click('#next')
 await page.click('#reveal')
 await page.waitForSelector('#notes',{state:'visible'})
 seen.add(i+":"+await page.textContent("h1"));if(i===5)assert.equal(await page.textContent("em"),"Joint #1")
 if(j===1)await page.screenshot({path:'scratch/final'+i+'.jpg'})
 }
}
assert.equal(seen.size,25)
assert.deepEqual(failures,[])
console.log('25 passed')
await page.click('#edit')
await page.fill('#title','Personal sample')
await page.click('.save')
await page.reload()
await page.locator('nav button').nth(4).click()
await page.keyboard.press('ArrowDown')
await page.keyboard.press('ArrowUp')
await page.mouse.wheel(0,-110)
await page.click('#reveal')
await page.mouse.wheel(0,100)
await page.waitForFunction(()=>document.querySelector('em').innerText==='02')
await page.waitForTimeout(550)
await page.mouse.wheel(0,-100)
await page.waitForFunction(()=>document.querySelector('em').innerText==='01')
await page.click('#edit')
await page.selectOption("#category","5");await page.selectOption("#rank","1")
assert.equal(await page.inputValue('#title'),'Personal sample')
console.log('Sound toggle, editing, persisted name and wheel reversal passed')
}finally{await browser.close()}
})()
