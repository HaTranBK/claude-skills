#!/usr/bin/env python3
"""Upload one vertical video to YouTube Studio through the dedicated Chrome (port 9333) and publish it.

  upload.py --video out/x.mp4 --title "..." --description-file d.txt [--thumbnail t.png]
            [--visibility public|unlisted|private] [--channel ID] [--dry-run]

--dry-run checks login, channel and duplicate title, and uploads nothing.
Stops, leaving the video private or draft, on: wrong channel, same title already there,
a YouTube check that does not say "no issues", or any field that does not read back.
"""
import argparse
import json
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

PORT = 9333
_CHANNEL_FILE = Path.home() / '.config/youtube-short-video/channel'
CHANNEL = os.environ.get('YT_CHANNEL') or (_CHANNEL_FILE.read_text().strip() if _CHANNEL_FILE.is_file() else None)

BROWSER = r'''
import json, os, time, sys
C = json.loads(os.environ['YT_CFG'])
D = 'ytcp-uploads-dialog '

def stop(msg):
    print('STOP: ' + msg); sys.exit(2)

def wait_js(expr, timeout=60, what=''):
    end = time.time() + timeout
    while time.time() < end:
        v = js(expr)
        if v: return v
        time.sleep(2)
    stop('timed out waiting for ' + (what or expr))

def q(sel):
    return 'document.querySelector(%s)' % json.dumps(sel)

def click(sel, what):
    wait_js('!!%s && %s.getAttribute("aria-disabled") !== "true"' % (q(sel), q(sel)), 60, what)
    js(q(sel) + '.click()'); time.sleep(2)

def set_file(sel, path):
    # browser-use's upload_file() reads the whole DOM, which hangs on Studio.
    wait_js('!!' + q(sel), 60, sel)
    oid = cdp('Runtime.evaluate', expression=q(sel))['result']['objectId']
    cdp('DOM.setFileInputFiles', files=[path], objectId=oid)

def set_text(sel, text):
    wait_js('!!' + q(sel), 60, sel)
    js('(()=>{const e=%s; e.focus(); document.execCommand("selectAll")})()' % q(sel))
    type_text(text); time.sleep(2)
    # Blur, never press Escape: Escape closes the whole upload dialog.
    js('document.activeElement.blur()'); time.sleep(2)
    got = js(q(sel) + '.innerText').strip()
    if got.split() != text.split(): stop('field %s reads back as %r' % (sel, got))

shorts = 'https://studio.youtube.com/channel/%s/videos/short' % C['channel']
new_tab(shorts); time.sleep(8)
if C['channel'] not in js('location.href'): stop('not logged in to channel ' + C['channel'] + ': ' + js('location.href'))
rows = js("[...document.querySelectorAll('ytcp-video-row')].map(r=>r.innerText)")
if any(C['title'] in r for r in rows): stop('a video with this title already exists on the channel')
if C['dry_run']:
    print('DRY RUN OK: channel matches, %d Shorts listed, title is new' % len(rows)); sys.exit(0)

goto_url('https://studio.youtube.com/channel/%s/videos/upload?d=ud' % C['channel']); time.sleep(6)
set_file('ytcp-uploads-dialog input[type=file][name=Filedata]', C['video'])
set_text(D + '#title-textarea #textbox', C['title'])
set_text(D + '#description-textarea #textbox', C['description'])
click(D + 'tp-yt-paper-radio-button[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]', 'not-made-for-kids radio')

label = "(document.querySelector('ytcp-uploads-dialog span.progress-label')||{}).innerText||''"
done = ('Đã kiểm tra xong', 'Checks complete')
end, text = time.time() + 1800, ''
while time.time() < end:
    text = js(label)
    if any(d in text for d in done): break
    time.sleep(15)
if not any(d in text for d in done): stop('YouTube checks did not finish, video left unpublished: ' + text)
if not ('Không phát hiện vấn đề' in text or 'No issues' in text): stop('YouTube reports a problem, video left unpublished: ' + text)

for _ in range(3):
    click(D + '#next-button', 'next button')
radio = D + 'tp-yt-paper-radio-button[name=%s]' % C['visibility'].upper()
click(radio, 'visibility radio')
if js(q(radio) + '.getAttribute("aria-checked")') != 'true': stop('visibility radio did not stick')
url = js("([...document.querySelectorAll('ytcp-uploads-dialog a')].map(a=>a.href).find(h=>/youtu\\.be\\/|\\/shorts\\//.test(h)))||''")
click(D + '#done-button', 'publish/save button')
time.sleep(10)
goto_url(shorts); time.sleep(8)
row = js("([...document.querySelectorAll('ytcp-video-row')].map(r=>r.innerText).find(t=>t.includes(%s)))||''" % json.dumps(C['title']))
want = {'public': ('Công khai', 'Public'), 'unlisted': ('Không công khai', 'Unlisted'), 'private': ('Riêng tư', 'Private')}[C['visibility']]
if not any(w in row.split('\n') or w in row.split('\t') for w in want): stop('row does not show %s: %r (url %s)' % (want, row, url))
if C['thumbnail']:
    # Set from the edit page and saved: a thumbnail set inside the upload dialog did not stick.
    vid = url.rstrip('/').split('/')[-1]
    if not vid: stop('published, but no video url was read, so the thumbnail is not set')
    goto_url('https://studio.youtube.com/video/%s/edit' % vid); time.sleep(10)
    set_file('ytcp-thumbnail-uploader input[type=file]', C['thumbnail']); time.sleep(12)
    save = 'ytcp-button#save'
    if js(q(save) + '.getAttribute("aria-disabled")') == 'true': stop('published at %s, but YouTube did not take the thumbnail' % url)
    click(save, 'save button'); time.sleep(10)
    if js(q(save) + '.getAttribute("aria-disabled")') != 'true': stop('published at %s, but the thumbnail did not save' % url)
print('DONE %s %s' % (C['visibility'], url))
'''


def chrome_up():
    try:
        urllib.request.urlopen(f'http://127.0.0.1:{PORT}/json/version', timeout=2)
        return True
    except OSError:
        return False


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--video', required=True)
    p.add_argument('--title', required=True)
    p.add_argument('--description-file', required=True)
    p.add_argument('--thumbnail')
    p.add_argument('--visibility', choices=['public', 'unlisted', 'private'], default='public')
    p.add_argument('--channel', default=CHANNEL)
    p.add_argument('--dry-run', action='store_true')
    a = p.parse_args()
    if not a.channel:
        sys.exit(f'set the channel id: --channel, $YT_CHANNEL or {_CHANNEL_FILE}')
    files = [a.video, a.description_file] + ([a.thumbnail] if a.thumbnail else [])
    missing = [f for f in files if not Path(f).is_file()]
    if missing:
        sys.exit(f'missing file(s): {", ".join(missing)}')
    if len(a.title) > 100:
        sys.exit('title is longer than 100 characters')
    if not chrome_up():
        subprocess.Popen(['google-chrome', f'--remote-debugging-port={PORT}',
                          f'--user-data-dir={Path.home() / ".chrome-youtube"}', 'https://studio.youtube.com'],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
        for _ in range(30):
            time.sleep(1)
            if chrome_up():
                break
        else:
            sys.exit('dedicated Chrome did not open its debugging port')
    cfg = {'video': str(Path(a.video).resolve()), 'title': a.title.strip(),
           'description': Path(a.description_file).read_text().strip(),
           'thumbnail': str(Path(a.thumbnail).resolve()) if a.thumbnail else None,
           'visibility': a.visibility, 'channel': a.channel, 'dry_run': a.dry_run}
    env = dict(os.environ, YT_CFG=json.dumps(cfg), BU_NAME='youtube', BU_CDP_URL=f'http://127.0.0.1:{PORT}')
    sys.exit(subprocess.run(['browser-use'], input=BROWSER, text=True, env=env).returncode)


if __name__ == '__main__':
    main()
