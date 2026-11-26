from PIL import Image, ImageDraw
import os
os.chdir(os.path.join(os.path.dirname(__file__),"..","public"))
def icon(size, maskable=False, path=None):
    S=size*4
    im=Image.new("RGBA",(S,S),(0,0,0,0))
    top=(31,81,48); bot=(82,168,104)
    bg=Image.new("RGBA",(S,S)); bd=ImageDraw.Draw(bg)
    for y in range(S):
        t=y/S; bd.line([(0,y),(S,y)],fill=tuple(int(top[i]*(1-t)+bot[i]*t) for i in range(3))+(255,))
    mask=Image.new("L",(S,S),0); md=ImageDraw.Draw(mask)
    if maskable: md.rectangle([0,0,S,S],fill=255)
    else: md.rounded_rectangle([0,0,S-1,S-1],radius=int(S*0.22),fill=255)
    im.paste(bg,(0,0),mask)
    d=ImageDraw.Draw(im); k=0.74 if maskable else 1.0; cx=S/2; base=S*(0.5+0.30*k)
    d.ellipse([cx-S*0.30*k, base-S*0.06*k, cx+S*0.30*k, base+S*0.08*k], fill=(122,84,53,255))
    sx,sy=S*(0.5+0.25*k),S*(0.5-0.32*k); d.ellipse([sx-S*0.075*k,sy-S*0.075*k,sx+S*0.075*k,sy+S*0.075*k], fill=(244,182,59,255))
    top_y=S*(0.5-0.02*k)
    d.line([(cx,base-S*0.02*k),(cx,top_y)],fill=(255,255,255,255),width=int(S*0.04*k))
    def leaf(ang, side):
        L=Image.new("RGBA",(S,S),(0,0,0,0)); ld=ImageDraw.Draw(L)
        lw,lh=S*0.30*k,S*0.13*k
        x0=cx if side>0 else cx-lw
        ld.ellipse([x0,top_y-lh/2,x0+lw,top_y+lh/2],fill=(255,255,255,255))
        L=L.rotate(ang,center=(cx,top_y),resample=Image.BICUBIC)
        im.alpha_composite(L)
    leaf(-35,-1); leaf(35,1)
    out=im.resize((size,size),Image.LANCZOS)
    if path: out.save(path)
icon(192,path="icons/icon-192.png"); icon(512,path="icons/icon-512.png"); icon(512,True,"icons/maskable-512.png")
Image.open("icons/maskable-512.png").convert("RGB").resize((180,180),Image.LANCZOS).save("icons/apple-touch-icon.png")
icon(64,path="icons/favicon.png"); icon(96,True,"icons/badge-96.png")
