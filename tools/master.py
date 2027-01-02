"""Measure existing recordings with FFmpeg EBU R128. No re-encoding."""
import json, re, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

def measure(path):
    args = ['ffmpeg','-nostdin','-hide_banner','-threads','1','-filter_threads','1','-i',str(path),
            '-af','ebur128=peak=true:framelog=verbose','-f','null','-']
    summary = subprocess.run(args,check=True,capture_output=True,text=True).stderr.split('Summary:')[-1]
    return path.stem, [float(re.search(pattern,summary)[1]) for pattern in
                       (r'I:\s+([-\d.]+) LUFS',r'Peak:\s+([-\d.]+) dBFS')]

def trims(data):
    songs = set(re.findall("'([^']+)'",next(l for l in Path('src/sfx.js').read_text().splitlines() if 'const songs=' in l)))
    fx = dict(squirt=5,pump=4,fill=3,glass=5,slap=5,freeze=8,metal=1,splat=3,shatter=-3,grunt=-2,hurt=-6,geyser=-5,jet=-3)
    out={}
    for name,(lufs,peak) in data.items():
        # Short foley uses listening trims, since a sub-400 ms sample can read -70 LUFS.
        if name in fx:
            trim=fx[name]
        elif name in songs:
            trim=min(-15.5-lufs,-1-peak)
        else:
            trim=max(-8,min(8,-18-lufs,-peak+2))
        out[name]=round(trim,1)
    return out

if __name__ == '__main__':
    import sys
    if len(sys.argv)>1:
        data=json.loads(Path(sys.argv[1]).read_text())
    else:
        with ThreadPoolExecutor(3) as pool:
            data=dict(pool.map(measure,sorted(Path('assets/audio').glob('*.*'))))
    print(json.dumps(trims(data),separators=(',',':')))
