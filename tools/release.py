"""Run R44 checks serially from the repo root. Pass a freshly built offline HTML."""
import os
from pathlib import Path
import subprocess
import sys

def check(script, *args, engine='chromium'):
    env = os.environ.copy()
    for flag in ('WEBKIT', 'FIREFOX'):
        env.pop(flag, None)
    if engine != 'chromium':
        env[engine.upper()] = '1'
    command = [sys.executable, 'tools/' + script + '.py', *args]
    print(engine, *command, flush=True)
    subprocess.run(command, check=True, env=env)

if __name__ == '__main__':
    if len(sys.argv) != 2 or not Path(sys.argv[1]).is_file():
        sys.exit('Usage: python tools/release.py Drenched-R44.html')
    offline = sys.argv[1]
    for suite in ('saves', 'telegraphs', 'pacing', 'regress', 'animation', 'balance', 'visibility'):
        check('campaign', '--' + suite)
    for difficulty in ('0', '1', '2'):
        check('campaign', '--combat', difficulty)
    check('audio')
    for engine in ('chromium', 'firefox', 'webkit'):
        check('presentation', engine=engine)
        check('transfer', offline, engine=engine)
    check('endurance', 'chromium', '3')
    check('live', offline, '2')
