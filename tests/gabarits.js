/* Cherche, hors gabarits T`…`, les « \x » qui ne sont pas des échappements voulus (\n, \\, \", \', \`, \$, \uXXXX) :
   une commande LaTeX écrite dans une chaîne ordinaire y perd sa barre oblique (« \frac » devient « rac »). */
const fs=require('fs'),path=require('path'),dossier=path.join(__dirname,'..','js');let trouves=0;for(const f of fs.readdirSync(dossier)){const s=fs.readFileSync(path.join(dossier,f),'utf8');let i=0,l=1;const st=[];
const adv=()=>{if(s[i]==='\n')l++;i++};const code=()=>{let d=0;let prev='';while(i<s.length){const c=s[i];if(c==='/'&&s[i+1]==='/'&&prev!=='\\'){while(i<s.length&&s[i]!=='\n')i++;continue}if(c==='/'&&s[i+1]==='*'){while(!(s[i]==='*'&&s[i+1]==='/'))adv();i+=2;continue}
if(c==='/'&&/[(,=:\[!&|?{};\n]/.test(prev||'(')){i++;let cl=false;while(i<s.length){if(s[i]==='\\'){i+=2;continue}if(s[i]==='[')cl=true;if(s[i]===']')cl=false;if(s[i]==='/'&&!cl)break;if(s[i]==='\n')break;i++}i++;prev='x';continue}
if(c==='"'||c==="'"){i++;while(s[i]!==c){if(s[i]==='\\'){chk(s[i+1]);i++}adv()}i++;prev='x';continue}
if(c==='`'){const raw=/T$/.test(s.slice(Math.max(0,i-1),i))&&!/[A-Za-z0-9_]/.test(s[i-2]||' ')||/String\.raw$/.test(s.slice(Math.max(0,i-10),i));i++;tpl(raw);prev='x';continue}
if(c==='{')d++;if(c==='}'){if(d===0)return;d--}if(!/\s/.test(c))prev=c;adv()}};
const chk=c=>{const suite=s.slice(i+2,i+9);if((c==='n'&&/^(eq|e|u|ot|otin|abla)(?![a-z])/.test(suite))||!/[\\"'`$nru\n]/.test(c)){trouves++;console.log('ECHEC barre oblique perdue',f+':'+l,'\\'+c,s.slice(i,i+40).replace(/\n/g,' '))}};
const tpl=raw=>{while(i<s.length&&s[i]!=='`'){if(s[i]==='\\'){if(!raw)chk(s[i+1]);i+=2;continue}if(s[i]==='$'&&s[i+1]==='{'){i+=2;code();i++;continue}adv()}i++};code();}

module.exports=trouves;
