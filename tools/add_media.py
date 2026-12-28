#!/usr/bin/env python3
"""Copy final post files into media/YYYY-MM/ and make their previews.

Usage:
  python3 tools/add_media.py 2027-01 path/to/2027_01_Social_Name_1080x1350.png [more files...]

For each file this:
  - copies it to media/YYYY-MM/<name> (refuses to overwrite: give a replaced file a new name, like _r2)
  - makes media/YYYY-MM/pv/<name>.jpg (fit 720x900) and pv/<name>_t.jpg (fit 160x200)
  - for a video, makes the preview from a frame at 1 second and uses it as the poster
  - prints the JSON file entry to paste into the post's variants[].files in data/posts.json

Needs Pillow (pip install pillow) and, for video, ffmpeg and ffprobe.
"""
import json, os, shutil, subprocess, sys, tempfile
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VIDEO = ('.mp4', '.mov', '.m4v', '.webm')


def fit(im, w, h):
    im = im.copy()
    im.thumbnail((w, h), Image.LANCZOS)
    return im


def video_frame(src):
    tmp = tempfile.NamedTemporaryFile(suffix='.png', delete=False).name
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '1', '-i', src, '-frames:v', '1', tmp], check=True)
    return tmp


def video_info(src):
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration',
                          '-of', 'json', src], capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    s = j['streams'][0]
    return s['width'], s['height'], float(j['format'].get('duration', 0))


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    month, files = sys.argv[1], sys.argv[2:]
    if len(month) != 7 or month[4] != '-':
        sys.exit('First argument must be the month folder, like 2027-01')
    dest = os.path.join(ROOT, 'media', month)
    os.makedirs(os.path.join(dest, 'pv'), exist_ok=True)
    entries = []
    for src in files:
        name = os.path.basename(src)
        stem, ext = os.path.splitext(name)
        out = os.path.join(dest, name)
        if os.path.exists(out):
            sys.exit(f'{out} already exists. Give the replacement a new name (add _r2, _r3...).')
        shutil.copy2(src, out)
        rel = f'media/{month}/{name}'
        pv, th = f'media/{month}/pv/{stem}.jpg', f'media/{month}/pv/{stem}_t.jpg'
        e = {'file': rel, 'bytes': os.path.getsize(out)}
        if ext.lower() in VIDEO:
            w, h, dur = video_info(out)
            frame = video_frame(out)
            im = ImageOps.exif_transpose(Image.open(frame)).convert('RGB')
            os.remove(frame)
            e.update(type=ext[1:].upper(), poster=pv, note=f'{round(dur)} sec')
        else:
            im = ImageOps.exif_transpose(Image.open(out)).convert('RGB')
            w, h = im.size
            e['type'] = ext[1:].upper()
        fit(im, 720, 900).save(os.path.join(ROOT, pv), quality=82)
        fit(im, 160, 200).save(os.path.join(ROOT, th), quality=80)
        e.update(preview=pv, thumb=th, aspect=f'{w}/{h}', alt='')
        entries.append(e)
    print(json.dumps(entries, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
