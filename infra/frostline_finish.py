from pathlib import Path
import json,sys,subprocess as sp
from PIL import Image,ImageDraw,ImageFont
D=Path(sys.argv[1])
plan=json.loads((D/'plan.json').read_text())
cuts=plan['cuts']
lines=[
(0,'WHERE DID','THE ICE GO?','Ever fill a bottle with ice, then wonder where it all went by lunch?'),
(6,'ONE WALL','ONE SHORTCUT','In a single wall bottle, heat has a shortcut to your drink.'),
(11,'HEAT','MOVES IN','The metal conducts heat from the warm air outside to the cold water inside.'),
(16,'GOING, GOING…','GONE.','Your ice absorbs that energy as it melts. And there goes the crunch.'),
(21,'MEET','FROSTLINE','Now look inside Frostline. There are two steel walls, with a tiny gap between them.'),
(27,'THE SECRET?','ALMOST NOTHING.','We remove almost all the air from that gap. That creates a vacuum.'),
(33,'LESS AIR','LESS TRANSFER','With so few molecules left, very little heat can cross that space by conduction.'),
(39,'YOUR ICE','LASTS LONGER','Heat can still sneak in through the lid and rim. But the ice melts more slowly.'),
(45,'KEEP IT','CAPPED','Keep the lid on between sips.'),
(48,'FILL IT.','SEAL IT.','Before you head out, add a handful of ice, fill it up and twist the lid shut.'),
(55,'FROSTLINE','SHOP NOW','Make the last sip a cold one. Shop Frostline today.')]
args=[]
filters=[]
for i,(start,a,b,words) in enumerate(lines):
    f=D/f'voice{i}.aiff'
    sp.run(['say','-v','Samantha','-r','164','-o',f,words],check=True)
    dur=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
    length=(lines[i+1][0] if i+1<len(lines) else 60)-start
    args+=['-i',str(f)]
    filters.append(f'[{i+1}:a]atempo={max(1,dur/(length-.25))},adelay={start*1000+80}:all=1[a{i}]')
meta=D/'chapters.txt'
meta.write_text(';FFMETADATA1\n'+''.join(f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={a*1000}\nEND={b*1000}\ntitle={label}\n' for a,b,label in zip(cuts,cuts[1:],plan['labels'])))
filters.append(''.join(f'[a{i}]' for i in range(len(lines)))+f'amix=inputs={len(lines)}:normalize=0,apad,loudnorm=I=-16:TP=-2:LRA=7[a]')
proc=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','540x960','-r','24','-i','-',*args,'-i',meta,'-map_chapters',str(len(lines)+1),'-filter_complex',';'.join(filters),'-map','0:v','-map','[a]','-t','60','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-movflags','+faststart','-metadata','comment='+json.dumps(plan),D/'ad.mp4'],stdin=sp.PIPE)
font='/System/Library/Fonts/Supplemental/'
grad=Image.radial_gradient('L').resize((540,960))
bg=Image.composite(Image.new('RGB',grad.size,'#041733'),Image.new('RGB',grad.size,'#3988a6'),grad)
for n in range(1440):
    t=n/24
    start,a,b,_=next(l for l in reversed(lines) if l[0]<=t)
    im=bg.copy()
    obj=Image.open(D/f'frame{n+1:04}.png').convert('RGBA')
    im.paste(obj,mask=obj.getchannel('A'))
    d=ImageDraw.Draw(im)
    def title(y,text,color,size):
        f=ImageFont.truetype(font+'Impact.ttf',size)
        if f.getlength(text)>474:f=ImageFont.truetype(font+'Impact.ttf',int(size*474/f.getlength(text)))
        d.text((270,y),text,font=f,fill=color,anchor='mm',stroke_width=3,stroke_fill='#081935')
    title(110,a,'white',57)
    title(810+int(20*max(0,1-(t-start)*6)),b,'#ffde52' if t<21 else '#78ffed',74)
    d.rectangle((30,894,30+480*t/60,897),fill='#78ffed')
    proc.stdin.write(im.tobytes())
proc.stdin.close()
assert proc.wait()==0
