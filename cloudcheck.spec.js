import {test,expect} from "@playwright/test";
import {signIn,openBuilding} from "./helpers.js";
test.use({channel:"chrome"});
test.skip(!process.env.NAPMAP_CLOUD_TEST, "Requires isolated Supabase preview on port 5301");
test("shared check-in",async({browser})=>{
 const a=await browser.newPage(),b=await browser.newPage();
 for(const p of [a,b]){
 await p.clock.install({time:new Date("2026-12-15T06:00:00Z")});
 await signIn(p);
 if(p===a) await p.addInitScript(()=>localStorage.setItem("napmap-usage",JSON.stringify({share:true,publicCheckIns:true,entries:[]})));
 await p.route("**/rpc/nap_sync",route=>route.request().postDataJSON()?.op==="stats" ? route.fulfill({json:{reviews:[],likes:{},stats:{},visits:[]}}) : route.continue());
 await p.goto("http://127.0.0.1:5301");
 await openBuilding(p);
 await p.getByRole("button",{name:"6F"}).click();
 await p.locator(".pin").filter({hasText:"6.5F"}).click();
 await expect(p.getByText(/其他公開報到 0/)).toBeVisible({timeout:9000});
 }
 await expect(a.getByLabel(/本次瀏覽時/)).toHaveCount(0);
 await a.getByRole("button",{name:"已到現場"}).click();
 await a.getByRole("button",{name:"跳過"}).click();
 await expect(b.getByText(/其他公開報到 1/)).toBeVisible({timeout:15000});
 await a.locator(".live").getByRole("button",{name:"我已離開"}).click();
 await expect(b.getByText(/其他公開報到 0/)).toBeVisible({timeout:15000});
});
