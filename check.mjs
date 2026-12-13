import {chromium} from 'playwright-core'
let b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
let p=await b.newPage({viewport:{width:850,height:540}})
p.on('pageerror',console.error);p.on('console',m=>console.log(m.text().slice(0,600)))
await p.goto(process.argv[2]||'http://localhost:5179')
await p.waitForSelector('#load',{state:'hidden',timeout:60000})
for(let i of [0,1,2]){await p.locator('nav button').nth(i).click();await p.waitForTimeout(1300);await p.screenshot({path:'/tmp/v'+i+'.jpg'})}
await b.close()
