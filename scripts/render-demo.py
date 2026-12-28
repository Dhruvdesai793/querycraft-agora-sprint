"""Render a captioned walkthrough from the Playwright recording."""
import json
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
TMP = Path('/tmp/querycraft-render')
TMP.mkdir(exist_ok=True)
FONT = '/usr/share/fonts/TTF/FiraSans-Regular.ttf'
BOLD = '/usr/share/fonts/TTF/FiraSans-Bold.ttf'
W, H = 1920, 1080
NAVY, AMBER, WHITE, MUTED = '#142438', '#ffbc58', '#ffffff', '#aabbd0'

def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)

def card(path, title, subtitle, label):
    image = Image.new('RGB', (W, H), NAVY)
    d = ImageDraw.Draw(image)
    for x in range(0, W, 64):
        d.line((x, 0, x, H), fill='#1b3048', width=1)
    for y in range(0, H, 64):
        d.line((0, y, W, y), fill='#1b3048', width=1)
    d.rounded_rectangle((100, 95, 1820, 985), radius=36, fill='#192b41', outline='#354a62', width=2)
    for offset in (0, 29, 58):
        d.polygon([(165, 161+offset),(205,139+offset),(245,161+offset),(205,183+offset)], fill=AMBER)
    d.text((270, 145), 'QueryCraft', font=font(46, True), fill=WHITE)
    d.text((165, 320), label, font=font(24, True), fill=AMBER)
    d.text((160, 383), title, font=font(86, True), fill=WHITE)
    d.multiline_text((165, 535), subtitle, font=font(38), fill=MUTED, spacing=14)
    for i, height in enumerate((75, 122, 178, 245)):
        x = 1360 + i*86
        d.rounded_rectangle((x, 825-height, x+55, 825), radius=8, fill=('#9c672d','#c17e34','#e49b42',AMBER)[i])
    image.save(path)

def run(args):
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *args], check=True)

common = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-r', '25', '-threads', '4', '-c:a', 'aac', '-b:a', '96k']
card(TMP/'intro.png', 'SQL practice, made visible.', 'A guided learning studio for vocational analytics.', 'PRODUCT WALKTHROUGH')
card(TMP/'outro.png', 'From query to skill.', 'Free starter path for learners.\nFuture cohort reporting for training providers.', 'QUERYCRAFT  /  NEXT STEPS')
for name, seconds in [('intro', 4), ('outro', 6)]:
    run(['-loop', '1', '-i', str(TMP/f'{name}.png'), '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
         '-t', str(seconds), '-vf', 'fade=t=in:st=0:d=0.25', *common, str(TMP/f'{name}.mp4')])

captions = json.loads(Path('/tmp/querycraft-captions.json').read_text())
filters = [
    'scale=1536:960', 'pad=1920:1080:192:60:color=0x142438',
    f"drawtext=fontfile={BOLD}:text='QUERYCRAFT  /  LEARNING STUDIO':fontsize=24:fontcolor=0xffbc58:x=192:y=17",
]
for index, item in enumerate(captions[:-1]):
    text_file = TMP/f'caption-{index}.txt'
    text_file.write_text(item['text'])
    start, end = item['at'], captions[index+1]['at']
    filters.append(f"drawtext=fontfile={FONT}:textfile={text_file}:fontsize=27:fontcolor=white:x=192:y=1031:enable='between(t,{start},{end})'")
run(['-i', '/tmp/querycraft-raw.webm', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
     '-vf', ','.join(filters), '-shortest', *common, str(TMP/'walkthrough.mp4')])
(TMP/'concat.txt').write_text(''.join(f"file '{TMP}/{name}.mp4'\n" for name in ('intro','walkthrough','outro')))
run(['-f', 'concat', '-safe', '0', '-i', str(TMP/'concat.txt'), '-c', 'copy', '-movflags', '+faststart', str(ROOT/'media/querycraft-demo.mp4')])

def stamp(seconds):
    ms = round(seconds * 1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'

srt = []
for i, item in enumerate(captions[:-1]):
    srt.append(f"{i+1}\n{stamp(item['at']+4)} --> {stamp(captions[i+1]['at']+4)}\n{item['text']}\n")
(ROOT/'media/querycraft-demo.srt').write_text('\n'.join(srt))
print('Rendered media/querycraft-demo.mp4 and captions.')
