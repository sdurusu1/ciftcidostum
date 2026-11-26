#!/usr/bin/env python3
"""İki çıktı üretir: Claude yapıtı (/home/claude/index.html) ve web uygulaması (os.path.join(ROOT,"site")/index.html)."""
import subprocess, time, re, os
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(ROOT,"src")+"/"
CORE=["data.js","data2.js","data3.js","svg.js","app.js","loc.js","vars.js","features.js","fotoplan.js","beginner.js","ai2.js","guide2.js","forecast.js","account.js","gate.js"]
head=open(SRC+"head.html").read()
core="".join(open(SRC+f).read()+"\n" for f in CORE)
build=time.strftime("%Y%m%d%H%M%S")
# 1) Claude yapıtı
art=head+"<script>\n"+core+open(SRC+"init.js").read()+"\n</script></body></html>"
open(os.path.join(ROOT,"claude-surumu.html"),"w").write(art)
# 2) PWA
pwa_head=head.replace("<title>Çiftçi Dostum</title>","""<title>Çiftçi Dostum</title>
<meta name="theme-color" content="#1f5130">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Çiftçi Dostum">
<meta name="description" content="Bahçe, sebze, meyve ve ağaç yetiştirme yardımcısı">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" type="image/png" href="icons/favicon.png">""")
assert pwa_head!=head
pwa=pwa_head+'<script src="config.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js"></script>\n<script>\n'+'window.CD_BUILD="'+build+'";\n'+core+open(SRC+"platform.js").read()+"\nPLATFORM.boot();\n</script></body></html>"
open(os.path.join(ROOT,"site","index.html"),"w").write(pwa)
sw=open(os.path.join(ROOT,"site","sw.js")).read()
sw=re.sub(r'const VERSION = "[^"]*";','const VERSION = "%s";'%build,sw)
open(os.path.join(ROOT,"site","sw.js"),"w").write(sw)
for name,html in (("artifact",art),("pwa",pwa)):
    js=html[html.rindex("<script>")+8:html.rindex("</script>")]
    open("/tmp/chk_%s.js"%name,"w").write(js)
    r=subprocess.run(["node","--check","/tmp/chk_%s.js"%name],capture_output=True,text=True)
    print(name,"OK" if r.returncode==0 else r.stderr[:500],len(html))
