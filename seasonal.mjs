import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:880,height:540}})
p.on('pageerror',console.error);p.on('console',m=>console.log(m.text().slice(0,450)))
await p.goto(process.argv[2]||'http://localhost:5179')
await p.waitForSelector('#load',{state:'hidden',timeout:90000})
await p.locator('#pause').click({force:true})
for(const [i,t,s] of [[1,2,0],[5,1,1],[4,0,2],[2,3,3],[0,1,1]]){
 await p.locator('nav button').nth(i).click({force:true})
 await p.selectOption('#season',{index:s})
 await p.selectOption('#time',{index:t})
 await p.waitForTimeout(1600)
 await p.screenshot({path:'/tmp/season'+i+'.jpg'})
 console.log(i)
}
await b.close()
