import { reading, ready } from "./reading.js";
import { HttpError, json, randomToken, readJson, sha256 } from "./http.js";
import { hit } from "./rate.js";

// Family profiles can disqualify an account, but cannot grant access to a vault.
// A different proof, derived on the client, is necessary on every unlock.
const deny = () => { throw new HttpError(403, "journal_locked"); };
const bad = () => { throw new HttpError(400, "journal_request"); };
const conflict = () => { throw new HttpError(409, "newer_revision"); };
const ttl = 15 * 60 * 1000;
const eligible = `EXISTS (SELECT 1 FROM sessions s JOIN accounts a ON a.id=s.account_id
 JOIN profiles p ON p.account_id=a.id WHERE a.id=?1 AND s.hash=?2 AND s.expires>?3
 AND s.created>?3-31536000000 AND a.google_sub IS NOT NULL
 AND p.pid='p1' AND p.edition='adult' AND p.gone=0)`;
const permitted = eligible + ` AND EXISTS (SELECT 1 FROM journal_grant g
 WHERE g.owner=?1 AND g.session_hash=?2 AND g.token_hash=?4 AND g.expires>?3)`;
const validBox = x => typeof x === "string" && x.length >= 40 && x.length <= 360000 && /^[A-Za-z0-9_-]+$/.test(x);
export async function journal(req,env,url,s,[action]) {
  const db=env.DB, id=s.account.id, session=s.hash;
  const b=await readJson(req,370000);
  if (!b || typeof b!=="object" || Array.isArray(b)) bad();
  const keys={allow:["grant","accept"],stop:["grant","permit"],analyze:["grant","permit","entry","clarification","revision","lang"],status:[],check:["grant"],open:["proof","initial","accept"],read:["grant"],save:["grant","cipher","revision","write"],lock:["grant"],withdraw:["grant"]};
  if (!Object.hasOwn(keys,action) || Object.keys(b).some(k=>!["scope",...keys[action]].includes(k))) bad();
  const scope=await sha256("journal-v1:"+id+":"+session);
  if (action!=="status" && b.scope!==scope) deny();
  const now=Date.now();
  const args=[id,session,now];
  if (action==="status") {
    const row=await db.prepare(`SELECT s.created,j.consent,EXISTS(SELECT 1 FROM journal_google_session WHERE session_hash=?2) AS verified FROM sessions s LEFT JOIN personal_journal j ON j.owner=s.account_id
      WHERE s.hash=?2 AND ${eligible}`).bind(...args).first();
    if(!row)deny();
    return json({scope,reading:ready(env),salt:await sha256("personal-journal:v1:"+id),exists:row.consent!=null,
      accepted:!!row.consent,fresh:!!row.verified && row.created>now-300000});
  }
  if(action==="open"){
    if(typeof b.proof!=="string"||!/^[a-f0-9]{64}$/.test(b.proof))bad();
    await hit(db,"journal:"+id,10,600);
    const verifier=await sha256("journal:proof:"+b.proof), grant=randomToken(32);
    const hash=await sha256(grant), expires=Date.now()+ttl;
    const batch=[];
    if(b.initial!==undefined){
      if(!validBox(b.initial)||b.accept!==true)bad();
      batch.push(db.prepare(`INSERT INTO personal_journal(owner,verifier,consent,cipher)
        SELECT ?1,?4,?3,?5 WHERE ${eligible} AND EXISTS(SELECT 1 FROM sessions WHERE hash=?2 AND created>?3-300000 AND EXISTS(SELECT 1 FROM journal_google_session WHERE session_hash=?2))
        ON CONFLICT(owner) DO NOTHING`).bind(id,session,Date.now(),verifier,b.initial));
    }
    if(b.accept===true)batch.push(db.prepare(`UPDATE personal_journal SET consent=?3
      WHERE owner=?1 AND verifier=?4 AND consent=0 AND ${eligible}`).bind(id,session,Date.now(),verifier));
    batch.push(db.prepare(`INSERT INTO journal_grant(owner,session_hash,token_hash,expires)
      SELECT owner,?2,?5,?6 FROM personal_journal WHERE owner=?1 AND verifier=?4 AND consent>0 AND ${eligible}
      ON CONFLICT(owner) DO UPDATE SET session_hash=excluded.session_hash,token_hash=excluded.token_hash,expires=excluded.expires`)
      .bind(id,session,Date.now(),verifier,hash,expires));
    const results=await db.batch(batch);
    if(results.at(-1).meta.changes!==1)deny();
    return json({grant,expires});
  }
  if(typeof b.grant!=="string"||!/^[\w-]{43}$/.test(b.grant))deny();
  const hash=await sha256(b.grant);
  const auth=()=>[id,session,Date.now(),hash];
  if(action==="lock"||action==="withdraw"){
    const statements=[];
    if(action==="withdraw")statements.push(db.prepare(`UPDATE personal_journal SET consent=0 WHERE owner=?1 AND ${permitted}`).bind(...auth()));
    statements.push(db.prepare("DELETE FROM journal_grant WHERE owner=? AND session_hash=? AND token_hash=?").bind(id,session,hash));
    const out=await db.batch(statements);
    if(action==="withdraw"&&!out[0].meta.changes)deny();
    return json({locked:true});
  }
  if(["allow","stop","analyze"].includes(action))return reading(action,b,req,env,url,auth,permitted);
  if(action==="check"){
    if(!await db.prepare(`SELECT 1 FROM personal_journal WHERE owner=?1 AND consent>0 AND ${permitted}`).bind(...auth()).first())deny();
    return json({ok:true});
  }
  if(action==="save"){
    if(!validBox(b.cipher)||!Number.isSafeInteger(b.revision)||b.revision<0||
       typeof b.write!=="string"||!/^[a-f0-9-]{36}$/.test(b.write))bad();
    await hit(db,"journal-write:"+id,720,600);
    await db.prepare(`UPDATE personal_journal SET cipher=?5,revision=revision+1,last_write=?6
      WHERE owner=?1 AND consent>0 AND revision=?7 AND last_write<>?6 AND ${permitted}`)
      .bind(...auth(),b.cipher,b.write,b.revision).run();
  }
  const row=await db.prepare(`SELECT revision,cipher,last_write FROM personal_journal
    WHERE owner=?1 AND consent>0 AND ${permitted}`).bind(...auth()).first();
  if(!row)deny();
  if(action==="save"){
    if(row.revision!==b.revision+1 || row.last_write!==b.write || row.cipher!==b.cipher)conflict();
    return json({revision:row.revision,write:row.last_write});
  }
  return json({revision:row.revision,cipher:row.cipher});
}
