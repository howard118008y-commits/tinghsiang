#!/usr/bin/env python3
"""IG 新影片貼文 → ig/（影片、封面、stories.json），由 GitHub Actions 每天跑。
用法：IG_TOKEN=<粉專授權碼> IG_USER_ID=<IG 商業帳號 ID> python3 .github/ig_sync.py
只用標準函式庫＋ffmpeg。已寫死在 index.html 的貼文（data-code）和已抓過的不重抓。
只抓 SINCE（台灣日期）當天起發布的貼文，更早的舊影片不補抓；要補抓就把日期改早。
IG_API_BASE 可改指本機假 API（測試用）。"""
import datetime, json, os, re, subprocess, urllib.parse, urllib.request

ROOT = os.environ.get('SITE_ROOT') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'ig')
FEED = os.path.join(OUT, 'stories.json')
API = os.environ.get('IG_API_BASE', 'https://graph.facebook.com')
FIELDS = 'id,media_type,media_url,permalink,shortcode,timestamp'
TPE = datetime.timezone(datetime.timedelta(hours=8))
SINCE = datetime.date(2026, 12, 24)
# 短邊壓到 720、限位元率，控制 repo 成長
SCALE = "scale='if(gt(iw,ih),-2,min(720,iw))':'if(gt(iw,ih),min(720,ih),-2)'"


def get(url):
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.load(r)


def media(token, uid, pages=3):
    url = f'{API}/{uid}/media?' + urllib.parse.urlencode({'fields': FIELDS, 'limit': 50, 'access_token': token})
    for _ in range(pages):
        d = get(url)
        yield from d.get('data', [])
        url = d.get('paging', {}).get('next')
        if not url:
            break


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], check=True)


def main():
    token, uid = os.environ['IG_TOKEN'], os.environ['IG_USER_ID']
    os.makedirs(OUT, exist_ok=True)
    feed = json.load(open(FEED, encoding='utf-8')) if os.path.exists(FEED) else {'items': []}
    with open(os.path.join(ROOT, 'index.html'), encoding='utf-8') as f:
        have = set(re.findall(r'data-code="([^"]+)"', f.read())) | {s['code'] for s in feed['items']}
    added = 0
    for m in media(token, uid):
        m_code = re.search(r'/(?:p|reel|tv)/([^/?]+)', m.get('permalink') or '')
        code = m.get('shortcode') or (m_code and m_code.group(1))
        if m.get('media_type') != 'VIDEO' or not code or code in have:
            continue
        day = datetime.datetime.strptime(m['timestamp'], '%Y-%m-%dT%H:%M:%S%z').astimezone(TPE)
        if day.date() < SINCE:
            continue
        if not m.get('media_url'):  # 用了版權音樂的影片 API 不給檔案
            print('略過（API 沒給影片檔）:', code)
            continue
        base = f'{day:%Y%m%d}_{code}'
        raw = os.path.join(OUT, base + '.src')
        urllib.request.urlretrieve(m['media_url'], raw)
        ffmpeg('-i', raw, '-vf', SCALE, '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-maxrate', '2500k', '-bufsize', '5000k',
               '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', os.path.join(OUT, base + '.mp4'))
        ffmpeg('-ss', '0.5', '-i', os.path.join(OUT, base + '.mp4'), '-frames:v', '1', '-q:v', '3', os.path.join(OUT, base + '.jpg'))
        os.remove(raw)
        feed['items'].append({'code': code, 'date': f'{day:%Y.%m.%d}', 'src': f'ig/{base}.mp4'})
        have.add(code)
        added += 1
        print('新增:', base)
    feed['items'].sort(key=lambda s: s['date'], reverse=True)
    with open(FEED, 'w', encoding='utf-8') as f:
        json.dump(feed, f, ensure_ascii=False, indent=1)
    print(f'新增 {added} 支，共 {len(feed["items"])} 支')


if __name__ == '__main__':
    main()
