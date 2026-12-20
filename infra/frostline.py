import sys,subprocess as sp
from pathlib import Path
D=Path(sys.argv[1])
script=Path(__file__)
with (D/'blender.log').open('w') as log:
    sp.run(['blender','-b','--factory-startup','-t','5','--python-exit-code','1','-P',script.with_name('frostline_scene.py'),'--',D],stdout=log,stderr=sp.STDOUT,check=True)
sp.run([sys.executable,script.with_name('frostline_finish.py'),D],check=True)
