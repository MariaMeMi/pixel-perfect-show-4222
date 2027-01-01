import asyncio, base64, json
from PIL import Image
from playwright.async_api import async_playwright
RAW='expo/assets/app-store-plain/screenshot-%d.png'
S=0.7256; PW=330; B=9; ST=34; PTOP=292
TEAL=("linear-gradient(160deg,#3f7478 0%,#315c5f 45%,#1f3f42 100%)","#ffffff","rgba(255,255,255,.82)","rgba(255,255,255,.16)","#ffffff")
ROSE=("linear-gradient(160deg,#fbe9e7 0%,#f3c9cf 50%,#dbaebc 100%)","#1f3f42","#3d5457","rgba(255,255,255,.55)","#1f3f42")
LAV=("linear-gradient(160deg,#f1edfb 0%,#dcd4f5 55%,#c3b6ea 100%)","#2d2458","#4b427a","rgba(255,255,255,.55)","#2d2458")
slides=[
 (1,TEAL,"Your skincare day,<br>planned","Morning and evening steps to tick off",["daily check-in","skin score"],(20,540,410,612),24,None),
 (2,ROSE,"From selfie<br>to skin score","A score out of 100, and what to try this week",["5 skin areas","kept in your history"],(20,110,430,345),26,"#f4f2ed"),
 (3,LAV,"Will it suit<br>your skin?","Scan a barcode to see the ingredients worth a look",["barcode scan","ingredient photo"],(20,153,410,301),28,None),
 (4,TEAL,"Watch your<br>skin change","Every scan, check-in and product in one place",["scans","check-ins","products"],(8,120,422,262),24,"#f4f2ed"),
 (5,ROSE,"Compare two<br>products","See what they share and where they differ",["side by side","ingredient by ingredient"],(16,110,414,306),26,"#ffffff"),
 (7,TEAL,"Check in<br>every day","Rate how your skin feels and note what changed",["30 seconds","skin diary","private"],(12,130,320,220),24,"#f4f2ed"),
 (8,ROSE,"Rate what<br>works for you","Star your products and note how your skin liked them",["star ratings","your notes","private"],(20,355,410,450),24,"#ffffff"),
 (6,LAV,"A routine<br>for your goal","Pick a starter, get morning and evening steps",["hydrate","calm","glow","firm"],(20,158,410,292),28,None),
]
def b64(p): return base64.b64encode(open(p,'rb').read()).decode()
def html(n,th,h,sub,chips,c,rad,cbg):
    bg,ink,soft,chipbg,chipink=th
    im=Image.open(RAW%n).convert('RGB'); edge='#%02x%02x%02x'%im.getpixel((4,4))
    x0,y0,x1,y1=c; cw,ch=x1-x0,y1-y0
    Z=min(1.0,392/cw); W=cw*Z; H=ch*Z
    cy=PTOP+B+ST+((y0+y1)/2)*S if n in (1,4) else PTOP+B+ST+y0*S+H/2+(14 if cbg else 0)-4-(14 if n==2 else 0)
    pad=14 if cbg else 0
    chipsh=''.join(f'<span class="chip">{t}</span>' for t in chips)
    return f'''<html><head><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=block" rel="stylesheet">
<style>*{{margin:0;box-sizing:border-box}}body{{width:430px;height:932px;overflow:hidden;background:{bg};font-family:"Plus Jakarta Sans","Noto Sans",sans-serif;position:relative}}
.glow{{position:absolute;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.28),rgba(255,255,255,0) 65%);left:-140px;top:-180px}}
.glow2{{position:absolute;width:480px;height:480px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.20),rgba(255,255,255,0) 65%);right:-200px;top:380px}}
h1{{position:absolute;top:58px;left:0;width:430px;text-align:center;color:{ink};font-size:43px;line-height:47px;font-weight:800;letter-spacing:-1.2px}}
p{{position:absolute;top:166px;left:40px;width:350px;text-align:center;color:{soft};font-size:17px;line-height:23px;font-weight:600}}
.chips{{position:absolute;top:230px;left:0;width:430px;display:flex;justify-content:center;gap:8px}}
.chip{{background:{chipbg};color:{chipink};font-size:13px;font-weight:700;padding:7px 13px;border-radius:99px;border:1px solid rgba(255,255,255,.35)}}
.phone{{position:absolute;left:{(430-PW)/2}px;top:{PTOP}px;width:{PW}px;height:760px;border-radius:50px;background:#161c19;padding:{B}px;box-shadow:0 30px 60px rgba(20,30,28,.35),0 0 0 1.5px rgba(255,255,255,.25)}}
.screen{{width:100%;height:100%;border-radius:42px;overflow:hidden;background:{edge};position:relative}}
.status{{height:{ST}px;position:relative;font-size:12px;font-weight:700;color:#1e2621}}
.status b{{position:absolute;left:30px;top:11px}}.island{{position:absolute;left:50%;top:9px;width:88px;height:24px;margin-left:-44px;border-radius:14px;background:#0c0f0e}}
.bat{{position:absolute;right:26px;top:13px;width:23px;height:11px;border-radius:3.5px;border:1.2px solid rgba(30,38,33,.55)}}.bat i{{position:absolute;left:1.5px;top:1.5px;bottom:1.5px;width:14px;border-radius:1.5px;background:#1e2621}}
.screen img{{width:{PW-2*B}px;display:block}}
.call{{position:absolute;left:{(430-W-2*pad)/2}px;top:{cy-H/2-pad}px;padding:{pad}px;background:{cbg or 'transparent'};border-radius:{rad+pad/2}px;box-shadow:0 22px 44px rgba(20,30,28,.30),0 2px 6px rgba(20,30,28,.12);overflow:hidden}}
.call div{{width:{W}px;height:{H}px;border-radius:{rad if not cbg else 0}px;background:url(data:image/png;base64,{b64(RAW%n)});background-size:{430*Z}px auto;background-position:-{x0*Z}px -{y0*Z}px}}
</style></head><body><div class="glow"></div><div class="glow2"></div><h1>{h}</h1><p>{sub}</p><div class="chips">{chipsh}</div>
<div class="phone"><div class="screen"><div class="status"><b>9:41</b><div class="island"></div><div class="bat"><i></i></div></div><img src="data:image/png;base64,{b64(RAW%n)}"></div></div>
<div class="call"><div></div></div></body></html>'''
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(); ctx=await br.new_context(viewport={'width':430,'height':932},device_scale_factor=3)
        pg=await ctx.new_page()
        for s in slides:
            await pg.set_content(html(*s)); await pg.evaluate("document.fonts.ready")
            await pg.wait_for_function("document.fonts.check('800 43px \"Plus Jakarta Sans\"') && [...document.images].every(i=>i.complete)")
            await pg.screenshot(path=f'/tmp/shots/new-{s[0]}.png')
        await br.close()
asyncio.run(main())
ims=[Image.open(f'/tmp/shots/new-{n}.png').convert('RGB') for n in range(1,9)]
for n,i in enumerate(ims,1): print(n,i.size)
sh=Image.new('RGB',(8*440,932),'black')
for j,i in enumerate(ims): sh.paste(i.resize((430,932)),(j*440,0))
sh.save('/tmp/shots/sheet.png')
