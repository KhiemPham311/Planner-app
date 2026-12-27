rm -rf /home/claude/site2 && mkdir /home/claude/site2 && cd /home/claude/planner-app && cp -r $(ls -A | grep -v '^.git$') /home/claude/site2/ && cd /home/claude/site2
cat > config.js <<'J'
window.PLANNER={url:'https://test.supabase.co',key:'sb_publishable_x'};
window.__E=[];addEventListener('error',e=>__E.push('ERR '+e.message+' '+(e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno));addEventListener('unhandledrejection',e=>__E.push('REJ '+(e.reason?.stack||e.reason)));
document.addEventListener('securitypolicyviolation',e=>__E.push('CSP '+e.violatedDirective+' '+e.blockedURI));
{const F=window.fetch.bind(window),m=u=>String(u).replace('https://test.supabase.co',location.origin+'/mock');window.fetch=(u,o)=>u instanceof Request?F(new Request(m(u.url),u),o):F(m(u),o);
const W=window.WebSocket;window.WebSocket=class extends W{constructor(u,p){super(String(u).replace('wss://test.supabase.co','ws://'+location.host+'/mock'),p)}}}
J
sed -i "s#connect-src 'self'#connect-src 'self' ws://localhost:8300#" index.html; python3 tools/build.py >/dev/null
