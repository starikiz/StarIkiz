#!/usr/bin/env python3
"""Stari sadakat testi: notr + idle=0 pozu logodaki A maskesiyle karşılaştırır (IoU >= 0.97).
Kullanım: cd egitici-animasyonlar && python3 src/dev/stari-concepts/qc_iou.py [cikti_klasoru]
"""
import os, subprocess, sys
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'out', 'stari_qc')
os.makedirs(OUT, exist_ok=True)
for comp, name in (('StariFidelity', 'stari.png'), ('StariFidelityLogo', 'logo.png')):
    subprocess.run(['npx', 'remotion', 'still', 'src/dev/stari-entry.tsx', comp, os.path.join(OUT, name), '--frame=0', '--log=error'], cwd=ROOT, check=True)

logo = np.array(Image.open(os.path.join(OUT, 'logo.png')).convert('L')) > 128
a = np.array(Image.open(os.path.join(OUT, 'stari.png')).convert('RGB')).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
body = ((g > 120) & (g > b + 25)) | ((r > 200) & (g > 170) & (b < 170))  # lime / gölge / ışık / rim
iou = (body & logo).sum() / (body | logo).sum()
print(f'IoU = {iou:.4f}  (fazla {int((body & ~logo).sum())} px, eksik {int((logo & ~body).sum())} px)')
sys.exit(0 if iou >= 0.97 else 1)
