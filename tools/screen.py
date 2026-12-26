# python tools/screen.py <zoom out folder with L4.png> <phone folder> <img out>
# Puts the drawn screens into the photographed phone, tilt included, and saves the whole zoom as WebP.
import sys, json, cv2, numpy as np
z, ph, out = sys.argv[1:4]; N = 1536
L4 = cv2.imread(z + '/L4.png'); g = L4.max(2)
n, lab, st, cen = cv2.connectedComponentsWithStats((g < 20).astype(np.uint8)); k = 1 + np.argmax(st[1:, 4]); black = (lab == k).astype(np.uint8)
black = cv2.morphologyEx(black, cv2.MORPH_CLOSE, np.ones((25, 25)))
# straight edges of the screen, fitted away from the rounded corners
ys, xs = np.where(black); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); H_, W_ = y1 - y0, x1 - x0
rows = np.arange(int(y0 + .2 * H_), int(y1 - .2 * H_), 4); cols = np.arange(int(x0 + .3 * W_), int(x1 - .3 * W_), 4)
L = np.polyfit(rows, [np.where(black[r])[0].min() for r in rows], 1); R = np.polyfit(rows, [np.where(black[r])[0].max() for r in rows], 1)
T = np.polyfit(cols, [np.where(black[:, c])[0].min() for c in cols], 1); B = np.polyfit(cols, [np.where(black[:, c])[0].max() for c in cols], 1)
def meet(v, h): y = (h[0] * v[1] + h[1]) / (1 - h[0] * v[0]); return [v[0] * y + v[1], y]
quad = np.float32([meet(L, T), meet(R, T), meet(R, B), meet(L, B)]); print('screen corners', (quad / N).round(4).tolist())
UW, UH = 390, 790; Hs = cv2.getPerspectiveTransform(np.float32([[0, 0], [UW, 0], [UW, UH], [0, UH]]), quad)
def ui(name, scale, H, off=(0, 0)):
    im = cv2.imread(f'{ph}/{name}.png'); S = np.array([[1 / scale, 0, off[0]], [0, 1 / scale, off[1]], [0, 0, 1.]])
    ss = 2; big = cv2.warpPerspective(im, np.diag([ss, ss, 1.]) @ H @ S, (N * ss, N * ss), flags=cv2.INTER_AREA if False else cv2.INTER_LINEAR); return cv2.resize(big, (N, N), interpolation=cv2.INTER_AREA)
m = cv2.GaussianBlur(cv2.erode(black, np.ones((3, 3))).astype(np.float32), (0, 0), 1.2)[..., None]
lock = ui('lock', 3, Hs).astype(np.float32) * .97
L4s = np.clip(L4 * (1 - m) + (lock + L4 * .5) * m, 0, 255).astype(np.uint8)
home4 = ui('home', 5, Hs).astype(np.float32); L4h = np.clip(L4 * (1 - m) + (home4 * .98 + L4 * .5) * m, 0, 255).astype(np.uint8)
def at(H, p): v = H @ np.array([p[0], p[1], 1.]); return v[:2] / v[2]
c = at(Hs, (195, 320)) / N; s5 = float(np.hypot(*(at(Hs, (UW, 320)) - at(Hs, (0, 320)))) / N * 1.2); r5 = [float(c[0] - s5 / 2), float(c[1] - s5 / 2), s5]
Z = lambda r: np.array([[1 / r[2], 0, -r[0] * N / r[2]], [0, 1 / r[2], -r[1] * N / r[2]], [0, 0, 1.]])
# the same phone, unlocked and healed: enlarged photo around it, sharp screen inside
H5 = Z(r5) @ Hs; L5 = ui('home', 5, H5); big = cv2.warpPerspective(L4, Z(r5), (N, N), flags=cv2.INTER_CUBIC); m5 = cv2.warpPerspective(m[..., 0], Z(r5), (N, N), flags=cv2.INTER_CUBIC); m5 = np.clip((cv2.GaussianBlur(m5, (0, 0), 2) - .35) / .3, 0, 1)[..., None]
L5 = np.clip(big * (1 - m5) + L5 * m5, 0, 255).astype(np.uint8)
s6 = .29 * .93 / 1.2; r6 = [.5 - s6 / 2, .5 - s6 / 2, s6]; H6 = Z(r6) @ H5; L6 = ui('icon', 14, H6, (125, 250))
dot = at(H6, (195, 270 + 28)) / N; s7 = .2; r7 = [float(dot[0] - s7 / 2), float(dot[1] - s7 / 2), s7]
icons = [[round(float(v), 4) for v in at(H5, (x, y)) / N] for y in (163, 320, 477) for x in (71, 195, 319)]
def bake(parent, child, r):  # so far-away views already show the lit phone
    n = int(round(r[2] * N)); x, y = int(round(r[0] * N)), int(round(r[1] * N)); t = cv2.resize(child, (n, n), interpolation=cv2.INTER_AREA); e = np.minimum.outer(np.minimum(np.arange(n), n - 1 - np.arange(n)), np.full(n, n)); e = np.minimum(e, e.T); k = np.clip(e / n / .09, 0, 1)[..., None]
    o = parent.copy(); o[y:y + n, x:x + n] = o[y:y + n, x:x + n] * (1 - k) + t * k; return o
R = json.load(open(z + '/../rects.json')); L3 = bake(cv2.imread(z + '/L3.png'), L4s, R[3]); L2 = bake(cv2.imread(z + '/L2.png'), L3, R[2])
rects = [[r[0], r[1], r[2]] for r in json.load(open(z + '/../rects.json'))][:4] + [r5, r6, r7]
json.dump({'rects': [[round(v, 5) for v in r] for r in rects], 'icons': icons, 'iconSize': round(100 / 390 / 1.2, 4)}, open(out + '/../../../data/dive.json', 'w'))
for i in range(7):
    im = {2: L2, 3: L3, 4: L4s, 5: L5, 6: L6}.get(i); im = cv2.imread(f'{z}/L{i}.png') if im is None else im
    cv2.imwrite(f'{out}/{i}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 84]); cv2.imwrite(f'{out}/{i}-s.webp', cv2.resize(im, (900, 900), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 78])
cv2.imwrite(f'{out}/4h.webp', L4h, [cv2.IMWRITE_WEBP_QUALITY, 84]); cv2.imwrite(f'{out}/4h-s.webp', cv2.resize(L4h, (900, 900), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 78])
hit = at(Hs, (262, 300)) / N; j = json.load(open(out + '/../../../data/dive.json')); j['hit'] = [round(float(v), 4) for v in hit]; json.dump(j, open(out + '/../../../data/dive.json', 'w'))
p = cv2.imread(z + '/L0.png'); x, y, s = rects[0]; q = p[int((y - .02) * N):int((y + s) * N), int((x - .06) * N):int(x * N)]; print('pitch colour bgr', np.median(q.reshape(-1, 3), 0), 'rects', rects)
cv2.imwrite(z + '/screens.jpg', np.hstack([cv2.resize(v, (620, 620)) for v in (L4s, L5, L6)]))
