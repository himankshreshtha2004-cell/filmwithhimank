"""
Ingest videos into public/films/<slug>/ and write src/data/generated.json.
Never touches the source videos (reads only).

  python3 scripts/ingest.py            # everything in SOURCES
  python3 scripts/ingest.py slug ...   # only these slugs

Per film it writes:  film.mp4 (web copy <= 19 MB), preview.mp4 (muted 6 s FULL-HD background loop), hover.mp4 (small hover preview),
                     thumb.webp (16:9, or 9:16 for portrait films), bg.webp (cinematic background),
                     and records duration, size, fps, audio and a 3-colour palette (dominant / accent / dark).
To add your own film: add a line to SOURCES (video path, optional poster image, focus), run this, then add
an entry (or just the slug + title) in src/data/films.ts.
"""
import os, sys, json, subprocess, shutil
import numpy as np, cv2
from PIL import Image, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
U = "/mnt/user-data/uploads/"; PF = "/home/claude/pf/cine/public/films/"
MAXMB = 19.0
# slug: (video, poster image or None, focus x,y for the 16:9 / portrait thumbnail)
SOURCES = {
 "shiv-shakti":   (U+"eb673545-shiv_shakti_2.mp4", PF+"shiv-shakti/poster.webp", (.5,.4)),
 "karna-arjun":   (U+"907f649f-_____vs______.mp4", PF+"karna-arjun/poster.webp", (.5,.4)),
 "ananta":        (PF+"ananta/film.mp4", PF+"ananta/poster.webp", (.5,.45)),
 "two-worlds":    (PF+"two-worlds/film.mp4", PF+"two-worlds/poster.webp", (.5,.5)),
 "the-waterfall": (PF+"the-waterfall/film.mp4", PF+"the-waterfall/poster.webp", (.5,.45)),
 "chhau":         (PF+"chhau/film.mp4", PF+"chhau/poster.webp", (.5,.5)),
 "ice-rink":      (PF+"ice-rink/film.mp4", PF+"ice-rink/poster.webp", (.5,.5)),
 "the-crumb":     (PF+"the-crumb/film.mp4", PF+"the-crumb/poster.webp", (.5,.5)),
 "indian-museum": (U+"freelance_work_for_the_Indian_Museum__Kolkata_.mp4", PF+"indian-museum/poster.webp", (.5,.5)),
 "gail-day-2026": ("/home/claude/aifilm/videos/film07.mp4", None, (.5,.55)),
 "narayanastra":  (U+"Ashwathamas_Narayanastra_v03.mp4", PF+"narayanastra/poster.webp", (.5,.3)),
 "the-last-butterfly": (U+"The_last_butterfly.MP4", PF+"the-last-butterfly/poster.webp", (.5,.35)),
 "violet":        (U+"Violet.MP4", PF+"violet/poster.webp", (.5,.4)),
 "ardhanari":     (PF+"ardhanari/film.mp4", PF+"ardhanari/poster.webp", (.5,.35)),
 "the-door":      (PF+"the-door/film.mp4", PF+"the-door/poster.webp", (.5,.45)),
 "gail-christmas":(U+"gail_.mp4", PF+"gail-christmas/poster.webp", (.5,.5)),
 # ---- batch 3 (29 Nov 2026): 4 films + 7 advertisements ----
 "unfinished":          (U+"016dfd86-WhatsApp_Video_2026-11-29_at_12.35.18_AM.mp4", None, (.35,.45)),
 "independence-day-2026":(U+"1d401a65-WhatsApp_Video_2026-11-29_at_1.35.20_AM.mp4", None, (.5,.5)),
 "from-idea-to-film":   (U+"c6805d31-WhatsApp_Video_2026-11-29_at_12.40.49_AM.mp4", None, (.5,.5)),
 "room-307":            (U+"fb7192b1-WhatsApp_Video_2026-11-29_at_12.35.28_AM.mp4", None, (.6,.5)),
 "eclat-de-fruit":      (U+"28a969bb-WhatsApp_Video_2026-11-29_at_12.46.23_AM.mp4", None, (.5,.5)),
 "aurora-smart-glasses":(U+"60330952-WhatsApp_Video_2026-11-29_at_12.40.41_AM.mp4", None, (.5,.5)),
 "818-tequila":         (U+"fb9d0a04-WhatsApp_Video_2026-11-29_at_12.45.21_AM.mp4", None, (.5,.5)),
 "aloe-skincare":       (U+"07f659fd-WhatsApp_Video_2026-11-29_at_12.40.54_AM.mp4", None, (.5,.5)),
 "fanta-orange":        (U+"685a7ba4-WhatsApp_Video_2026-11-29_at_12.35.13_AM.mp4", None, (.5,.5)),
 "lip-gloss":           (U+"75f978b2-WhatsApp_Video_2026-11-29_at_12.41.21_AM.mp4", None, (.5,.5)),
 "aura-headphones":     (U+"94d8da9a-WhatsApp_Video_2026-11-29_at_12.45.42_AM.mp4", None, (.5,.5)),
}
# Hand-picked per film (seconds):  cover = thumbnail frame, start = where the 1080p background loop begins (its first frame is also bg.webp)
COVERS = {
 "shiv-shakti":(24.0,20.0), "karna-arjun":(82.3,82.3), "ananta":(20.8,20.8), "two-worlds":(34.4,34.4), "the-waterfall":(11.6,11.6),
 "chhau":(16.4,16.4), "ice-rink":(5.3,5.3), "the-crumb":(1.2,1.2), "indian-museum":(80.2,80.2), "gail-day-2026":(6.9,6.9),
 "narayanastra":(25.1,25.1), "the-last-butterfly":(108.8,106.1), "violet":(12.0,10.2), "ardhanari":(17.9,12.0), "the-door":(1.4,0.2), "gail-christmas":(9.7,7.5),
 "unfinished":(8.0,8.0), "independence-day-2026":(87.0,84.5), "from-idea-to-film":(4.4,2.0), "room-307":(2.0,0.0),
 "eclat-de-fruit":(41.0,37.5), "aurora-smart-glasses":(2.0,0.4), "818-tequila":(2.0,0.8), "aloe-skincare":(7.0,2.0),
 "fanta-orange":(5.5,1.5), "lip-gloss":(2.2,0.0), "aura-headphones":(5.0,1.0),
}
BGLEN = 6.0
# sharper still supplied by the user for a frame: slug -> (image, time in video)
STILLS = {"room-307": ("/mnt/user-data/uploads/ed92052a-image.jpg", 2.0), "unfinished": ("/mnt/user-data/uploads/2b46ee45-image.jpg", 8.0)}
LENS = {"shiv-shakti":5.0}   # per-film loop length (s) where a longer loop would run into a white flash / cut
def sh(*a): subprocess.run(["ffmpeg","-v","error","-y",*a],check=True)
def probe(p):
    j=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration,size:stream=codec_type,codec_name,width,height,avg_frame_rate,pix_fmt","-of","json",p]))
    v=next(s for s in j["streams"] if s["codec_type"]=="video"); n,d=(v.get("avg_frame_rate") or "30/1").split("/")
    return dict(dur=float(j["format"]["duration"]),size=int(j["format"]["size"]),w=v["width"],h=v["height"],codec=v["codec_name"],fps=float(n)/float(d or 1) if float(d or 0) else 30.,audio=any(s["codec_type"]=="audio" for s in j["streams"]))
def tiny_frames(p,fps,sz=24):
    raw=subprocess.run(["ffmpeg","-v","error","-i",p,"-vf",f"fps={fps},scale={sz}:{sz}","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    return np.frombuffer(raw,np.uint8).reshape(-1,sz,sz,3).astype(np.float32)
def frame_at(p,t,w=None):
    out="/tmp/_f.png"; sh("-ss",f"{t:.3f}","-i",p,"-frames:v","1",out); return Image.open(out).convert("RGB")
def score(im):
    a=np.asarray(im.resize((320,int(320*im.height/im.width)))).astype(np.float32); g=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_RGB2GRAY)
    sharp=cv2.Laplacian(g,cv2.CV_32F).var(); lum=g.mean(); con=g.std(); rg=a[...,0]-a[...,1]; yb=.5*(a[...,0]+a[...,1])-a[...,2]
    colr=np.sqrt(rg.std()**2+yb.std()**2)+.3*np.sqrt(rg.mean()**2+yb.mean()**2)
    pen=1.0 if 40<lum<190 else .4
    return pen*(np.log1p(sharp)*1.0+con*.06+colr*.05)
def best_time(p,dur):
    ts=np.linspace(dur*.08,dur*.92,18); best=max(ts,key=lambda t: score(frame_at(p,t))); return float(best)
def match_time(p,poster,dur):
    fr=tiny_frames(p,2 if dur<240 else 1); P=np.asarray(poster.resize((24,24))).astype(np.float32)
    d=((fr-P)**2).mean((1,2,3)); i=int(d.argmin()); return i/(2 if dur<240 else 1)
def palette(im):
    a=np.asarray(im.resize((96,54))).reshape(-1,3).astype(np.float32); K=cv2.kmeans(a,4,None,(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_MAX_ITER,20,1),3,cv2.KMEANS_PP_CENTERS)
    cnt=np.bincount(K[1].ravel(),minlength=4); cs=K[2]
    hsv=[cv2.cvtColor(np.uint8([[c]]),cv2.COLOR_RGB2HSV)[0,0] for c in cs]
    dom=cs[int(np.argmax(cnt))]; acc=cs[int(np.argmax([h[1]*(h[2]/255)**.7*(1+cnt[i]/cnt.sum()) for i,h in enumerate(hsv)]))]
    dark=cs[int(np.argmin(cs.sum(1)))]
    hx=lambda c:"#%02x%02x%02x"%tuple(int(x) for x in c)
    # keep the dominant from being too dark/too bright to tint with
    return dict(dom=hx(dom),acc=hx(acc),dark=hx(dark*.35))
def esrgan(img):
    import torch, spandrel
    m=spandrel.ModelLoader().load_from_file("/root/.cache/realesr-general-x4v3.pth").eval()
    a=np.asarray(img); t=torch.from_numpy(a.copy()).permute(2,0,1).float().unsqueeze(0)/255
    with torch.no_grad(): o=m(t)
    return Image.fromarray((o.squeeze(0).permute(1,2,0).clamp(0,1).numpy()*255).astype(np.uint8))
def crop_to(im,ar,fx,fy):
    w,h=im.size
    if w/h>ar: cw=int(h*ar); x=int(min(max(fx*w-cw/2,0),w-cw)); return im.crop((x,0,x+cw,h))
    ch=int(w/ar); y=int(min(max(fy*h-ch/2,0),h-ch)); return im.crop((0,y,w,y+ch))
def make_film(src,dst,info):
    mb=info["size"]/1e6
    if mb<=MAXMB and info["codec"]=="h264" and src.endswith(".mp4") and "/uploads/" not in src or (mb<=MAXMB and info["codec"]=="h264"):
        sh("-i",src,"-c","copy","-movflags","+faststart",dst); return
    short=min(info["w"],info["h"]); cap=720 if info["dur"]>60 else 1080
    vf=f"scale='if(gt(iw,ih),-2,min({cap},iw))':'if(gt(iw,ih),min({cap},ih),-2)'"
    kbps=int((MAXMB*.93*8e6/info["dur"]-96e3)/1000)
    sh("-i",src,"-vf",vf,"-c:v","libx264","-preset","veryfast","-b:v",f"{kbps}k","-maxrate",f"{int(kbps*1.35)}k","-bufsize",f"{kbps*2}k","-pix_fmt","yuv420p","-c:a","aac","-b:a","96k","-movflags","+faststart",dst)
    if os.path.getsize(dst)/1e6>MAXMB+0.4: raise SystemExit(f"{dst} too big")
def bars(P):
    """Letterbox/pillarbox detection: (x,y,w,h) of the picture without black bars."""
    g=np.asarray(P.convert("L")).astype(np.float32); H,W=g.shape; rm=g.mean(1); cm=g.mean(0)
    rs=g.std(1); cs_=g.std(0); ys=np.where((rm>4)|(rs>4))[0]; xs=np.where((cm>4)|(cs_>4))[0]
    if len(ys)==0 or len(xs)==0: return (0,0,W,H)
    y0,y1,x0,x1=int(ys[0]),int(ys[-1])+1,int(xs[0]),int(xs[-1])+1
    if ((y0<20 and H-y1<20) and (x0<20 and W-x1<20)): return (0,0,W,H)
    if (x1-x0)*(y1-y0) < 0.75*W*H: return (0,0,W,H)   # a dark frame, not real bars: never crop to a small box
    return (x0&~1,y0&~1,(x1-x0)&~1,(y1-y0)&~1)
def make_preview(src,dst,t0,dur,contain,length=BGLEN,box=None):
    """Full-HD background loop: 1920x1080 (16:9 crop) or 1080-high for tall/square films. Muted, high quality, faststart."""
    L=min(length,max(1.5,dur-t0-0.05)); t0=max(0,min(t0,dur-L))
    pre=f"crop={box[2]}:{box[3]}:{box[0]}:{box[1]}," if box else ""
    vf=pre+("crop='min(iw,ih*16/9)':'min(ih,iw*9/16)',scale=1920:1080:flags=lanczos" if not contain else "scale=-2:1080:flags=lanczos")
    sh("-ss",f"{t0:.2f}","-t",f"{L:.2f}","-i",src,"-an","-vf",vf+",format=yuv420p","-c:v","libx264","-preset","slow","-crf","18","-maxrate","9M","-bufsize","18M","-profile:v","high","-g","48","-movflags","+faststart",dst)
def make_hover(src,dst,t0,dur,contain,box=None):
    L=min(4.0,max(1.5,dur-t0-0.05)); t0=max(0,min(t0,dur-L))
    pre=f"crop={box[2]}:{box[3]}:{box[0]}:{box[1]}," if box else ""
    vf=pre+("scale=-2:640" if contain else "crop='min(iw,ih*16/9)':'min(ih,iw*9/16)',scale=640:360:flags=lanczos")
    sh("-ss",f"{t0:.2f}","-t",f"{L:.2f}","-i",src,"-an","-vf",vf+",format=yuv420p","-c:v","libx264","-preset","medium","-crf","27","-movflags","+faststart",dst)
def grab(src,t,slug=None):
    if slug in STILLS and abs(STILLS[slug][1]-t)<0.15: return Image.open(STILLS[slug][0]).convert("RGB")
    out="/tmp/_g.png"; sh("-ss",f"{t:.3f}","-i",src,"-frames:v","1","-compression_level","1",out); return Image.open(out).convert("RGB")

def main(only):
    gen=json.load(open(f"{ROOT}/src/data/generated.json")) if os.path.exists(f"{ROOT}/src/data/generated.json") else {}
    for slug,(src,poster,(fx,fy)) in SOURCES.items():
        if only and slug not in only: continue
        if not os.path.exists(src): print("MISSING",slug,src); continue
        out=f"{ROOT}/public/films/{slug}"; os.makedirs(out,exist_ok=True); info=probe(src); portrait=info["h"]>info["w"]*1.05
        print(slug,info["w"],info["h"],round(info["dur"],1),flush=True)
        film=f"{out}/film.mp4"
        if not os.path.exists(film): make_film(src,film,info)
        ct,st=COVERS[slug]; ct=min(ct,info["dur"]-.1); st=min(st,info["dur"]-.1)
        hq=src if os.path.exists(src) else film          # sharpest available picture: the ORIGINAL, not the web copy
        contain=portrait or info["w"]/info["h"]<1.4
        def clean(P):
            big=(P.height>=1400) if contain else (P.width>=1500)
            B=P if big else esrgan(P)                   # low-res stills are upscaled with Real-ESRGAN
            if contain: B=B.resize((int(1280*B.width/B.height),1280),Image.LANCZOS) if B.height>1280 else B
            else: B=B.resize((1920,int(1920*B.height/B.width)),Image.LANCZOS) if B.width>1920 else B
            return B.filter(ImageFilter.UnsharpMask(1.2,60,2))
        G0=grab(hq,st,slug); box=bars(G0)
        cr=lambda P: P.crop((box[0],box[1],box[0]+box[2],box[1]+box[3])) if box!=(0,0,P.width,P.height) else P
        if box!=(0,0,G0.width,G0.height): print("  bars cropped",box,flush=True)
        BG=clean(cr(G0)); TH=clean(cr(grab(hq,ct,slug))) if abs(ct-st)>.05 else BG
        bg=crop_to(BG,16/9,.5,.5) if not contain else BG
        bg.save(f"{out}/bg.webp",quality=88,method=6)
        T=crop_to(TH,9/16 if portrait else 16/9,fx,fy); T=T.resize((360,640) if portrait else (720,405),Image.LANCZOS); T.save(f"{out}/thumb.webp",quality=84,method=6)
        make_preview(hq,f"{out}/preview.mp4",st,info["dur"],contain,length=LENS.get(slug,BGLEN),box=box if box!=(0,0,G0.width,G0.height) else None); make_hover(hq,f"{out}/hover.mp4",st,info["dur"],contain,box=box if box!=(0,0,G0.width,G0.height) else None)
        t=ct; B=BG
        gen[slug]=dict(duration=round(info["dur"],2),w=info["w"],h=info["h"],fps=round(info["fps"],2),audio=info["audio"],portrait=portrait,coverT=round(t,2),contain=contain,palette=palette(B.resize((384,int(384*B.height/B.width)))),bytes=os.path.getsize(film))
        json.dump(gen,open(f"{ROOT}/src/data/generated.json","w"),indent=1)
    print("done")
main(sys.argv[1:])
