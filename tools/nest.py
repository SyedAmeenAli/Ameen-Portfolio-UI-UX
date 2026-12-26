# python tools/nest.py <folder with F0..Fn.png> <out folder>
# Lines each closer picture up with the one before it, so the zoom has no jump.
import sys, json, cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
SIZE = 1536
# where the next picture sits, as x, y, size on the picture before it
RECTS = json.load(open(src + '/rects.json'))
PINS = {1: ([[200, 128], [930, 235], [797, 857], [28, 745]], [[228, 147], [940, 255], [785, 815], [52, 700]])}
def feats(im):
    g = cv2.createCLAHE(3, (8, 8)).apply(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)); return cv2.SIFT_create(6000, contrastThreshold=.015).detectAndCompute(g, None)
base = cv2.imread(src + '/F0.png'); base = cv2.resize(base, (SIZE, SIZE), interpolation=cv2.INTER_AREA); cv2.imwrite(out + '/L0.png', base)
for i, r in enumerate(RECTS):
    x, y, s = r; n = int(round(s * SIZE)); X, Y = x * SIZE, y * SIZE
    M = np.float32([[SIZE / n, 0, -X * SIZE / n], [0, SIZE / n, -Y * SIZE / n]])
    crop = cv2.warpAffine(base, M, (SIZE, SIZE), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    if not __import__("os").path.exists(f"{src}/F{i+1}.png"): break
    new = cv2.imread(f'{src}/F{i+1}.png'); new = cv2.resize(new, (SIZE, SIZE), interpolation=cv2.INTER_CUBIC)
    # match at the detail level the crop really has
    k = max(1, SIZE / n / 1.6); a = cv2.GaussianBlur(crop, (0, 0), k * .6); b = cv2.GaussianBlur(new, (0, 0), k)
    small = 768; A = cv2.resize(a, (small, small)); B = cv2.resize(b, (small, small)); (ka, da), (kb, db) = feats(A), feats(B)
    m = [p for p, q in cv2.BFMatcher().knnMatch(db, da, k=2) if p.distance < .8 * q.distance]
    m = [p for p in m if np.hypot(*(np.subtract(kb[p.queryIdx].pt, ka[p.trainIdx].pt))) < small * .09]
    P = np.float32([kb[p.queryIdx].pt for p in m]); Q = np.float32([ka[p.trainIdx].pt for p in m])
    H, ok = cv2.findHomography(P, Q, cv2.RANSAC, 3.0) if len(m) > 12 else (np.eye(3), np.zeros(1))
    if int(ok.sum()) < 40:  # few matches: only allow move, turn and scale
        E, ok = cv2.estimateAffinePartial2D(P, Q, method=cv2.RANSAC, ransacReprojThreshold=5) if len(m) > 5 else (np.eye(3)[:2], np.zeros(1)); H = np.vstack([E, [0, 0, 1]])
    if i in PINS:  # corners picked by eye, in thousandths: this picture -> the crop
        H = cv2.getPerspectiveTransform(*[np.float32(v) * small / 1000 for v in PINS[i]])
    inl = int(ok.sum()); D = np.diag([SIZE / small, SIZE / small, 1.]); H = D @ H @ np.linalg.inv(D)
    c = cv2.perspectiveTransform(np.float32([[[0, 0], [SIZE, 0], [SIZE, SIZE], [0, SIZE]]]), H)[0]
    print(f'F{i+1}: {len(m)} matches, {inl} agree, corners move', np.round(c - np.float32([[0, 0], [SIZE, 0], [SIZE, SIZE], [0, SIZE]])).tolist())
    w = cv2.warpPerspective(new, H, (SIZE, SIZE), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_CONSTANT)
    mask = cv2.warpPerspective(np.ones((SIZE, SIZE), np.float32), H, (SIZE, SIZE)); mask = cv2.erode(mask, np.ones((9, 9))); mask = cv2.GaussianBlur(mask, (0, 0), 14)[..., None] * (mask[..., None] > .5)
    # pull the broad colour towards the parent, more at the edge than in the middle
    lo = lambda im: cv2.GaussianBlur(im.astype(np.float32), (0, 0), SIZE / 12); yy, xx = np.mgrid[0:SIZE, 0:SIZE] / SIZE; e = np.minimum(np.minimum(xx, 1 - xx), np.minimum(yy, 1 - yy)); edge = np.clip(1 - e / .32, 0, 1)[..., None]
    f = w.astype(np.float32) + (lo(crop) - lo(np.where(mask > .5, w, crop))) * (.25 + .6 * edge)
    fin = np.clip(f * mask + crop.astype(np.float32) * (1 - mask), 0, 255).astype(np.uint8)
    cv2.imwrite(f'{out}/L{i+1}.png', fin)
    chk = np.hstack([cv2.resize(v, (560, 560)) for v in (crop, fin, cv2.addWeighted(crop, .5, fin, .5, 0))]); cv2.imwrite(f'{out}/check{i+1}.jpg', chk)
    base = fin
