// Optional browser integration check. Start python3 -m http.server 8080 at repo root.
// Install the Playwright development dependency and Chromium in a separate test setup.
// This uses a fresh browser context and refuses to operate on any live site.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=process.env.SANCTUM_TEST_URL||'http://127.0.0.1:8080/sanctum/';
if(!['localhost','127.0.0.1'].includes(new URL(url).hostname))throw Error('Use an isolated localhost test instance.');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.getByRole('button',{name:'Quick Start',exact:true}).click();
  await page.locator('#dungeon-compass').waitFor({state:'visible'});
  assert.equal(await page.locator('#dungeon-compass').getAttribute('data-facing'),'E');
  await page.keyboard.press('d');assert.equal(await page.locator('#dungeon-compass').getAttribute('data-facing'),'S');
  await page.getByRole('button',{name:'Town [T]',exact:true}).click();
  await page.locator('#town-service-name').waitFor();assert.match(await page.locator('#town-service-name').innerText(),/Gilded Lantern Inn/);
  await page.locator('#town-tab-merchant').click();assert.equal(await page.locator('#town-service-name').innerText(),'Oakhaven Exchange');
  await page.locator('#town-descend').click();
  await page.getByRole('button',{name:'Saved games',exact:true}).click();await page.locator('#save-name').fill('Browser integration');
  await page.getByRole('button',{name:'Save named game',exact:true}).click();
  await page.getByText('Browser integration',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Restore previous autosave',exact:true}).waitFor();
  await page.getByRole('button',{name:'Close dialog',exact:true}).click();
  // Regression: keyboard dismissal restores :focus-visible to the save button.
  // Space must still interact with the dungeon return gate, not reopen saves.
  await page.getByRole('button',{name:'Saved games',exact:true}).click();
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('aria-label')),'Saved games');
  await page.keyboard.press('Space');
  await page.getByRole('heading',{name:'Oakhaven — Town Hub'}).waitFor();
  await page.locator('#town-descend').click();
  // Use a test-only fixture in the isolated browser context to test item target and real turn execution.
  await page.evaluate(()=>{state.party[3].mp=0;addItemToInventory('greater_mana');updateHUD();});
  await page.keyboard.press('i');await page.getByText('Greater Mana Potion',{exact:true}).waitFor();
  await page.evaluate(()=>{chooseFieldItem('greater_mana')});await page.keyboard.press('4');
  assert(await page.evaluate(()=>state.party[3].mp>0));
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{closeModal();startBattle(['slime']);});
  await page.locator('#battle-overlay').waitFor({state:'visible'});
  assert.equal(await page.locator('#auto-fight-toggle').isEnabled(),true);
  await page.evaluate(()=>{battle.enemies.forEach(e=>e.hp=0);endBattle(true);closeModal();startBattle(['crypt_warden'],true,null,0);});
  assert.equal(await page.locator('#auto-fight-toggle').isEnabled(),false);
  assert.equal(errors.length,0,errors.join('\n'));
  console.log('PASS: live browser controls, save/recovery, item target and special battle guard.');
  const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const mp=await mobile.newPage();await mp.goto(url);await mp.getByRole('button',{name:'Quick Start',exact:true}).tap();
  await mp.locator('#dungeon-compass').waitFor({state:'visible'});await mp.getByRole('button',{name:'↻',exact:true}).tap();
  assert.equal(await mp.locator('#dungeon-compass').getAttribute('data-facing'),'S');console.log('PASS: touch navigation.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
