import {useState,useEffect} from "react";
import {createClient} from "@supabase/supabase-js";

const db = createClient("https://hozjtthnqlgaoakwjicl.supabase.co",
  "sb_publishable_ugHU-NVs1Dl3neWv7ZkzDQ_I7FgJXOY", {auth:{detectSessionInUrl:false}});
let queue = Promise.resolve();
let retryAfter = 0;

export function useCloud(enabled, visit, animal) {
  const [snapshot,set] = useState(null);
  const [visible,show] = useState(false);
  function send(op="read", params={}) {
    queue = queue.then(async () => {
      if (Date.now()<retryAfter) return false;
      const session = await db.auth.getSession();
      if (session.error) throw session.error;
      if (!session.data.session) {
        const login = await db.auth.signInAnonymously();
        if (login.error) {
          retryAfter=Date.now()+60000;
          throw login.error;
        }
      }
      const {data,error}=await db.rpc("nap_sync",{op,...params})
        .abortSignal(AbortSignal.timeout(10000));
      if(error) throw error;
      set(data);
      return true;
    }).catch(()=>{set(null);return false});
    return queue;
  }
  useEffect(()=>{
    if(!enabled) return;
    let pending=false;
    async function refresh(){
      if(pending || document.hidden) return;
      pending=true;
      await send();
      pending=false;
    }
    refresh();
    const handle=setInterval(refresh,10000);
    document.addEventListener("visibilitychange",refresh);
    return ()=>{clearInterval(handle);document.removeEventListener("visibilitychange",refresh)};
  },[enabled]);
  const room=visible && visit?.id;
  useEffect(()=>{
    if(!room) return;
    const ping=()=>send("visit",{place:room,pet:animal});
    ping();
    const handle=setInterval(ping,60000);
    return ()=>{clearInterval(handle);send("leave")};
  },[room,animal]);
  return {snapshot,send,visible,show};
}
