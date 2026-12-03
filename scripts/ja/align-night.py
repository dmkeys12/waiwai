# python3 align.py day.png night.png out.png : warps night onto day (similarity transform from SIFT matches)
import sys, cv2, numpy as np
d=cv2.imread(sys.argv[1]); n=cv2.imread(sys.argv[2])
def prep(im):
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); g=cv2.createCLAHE(3,(8,8)).apply(g); return g
s=cv2.SIFT_create(6000)
k1,d1=s.detectAndCompute(prep(d),None); k2,d2=s.detectAndCompute(prep(n),None)
m=cv2.BFMatcher().knnMatch(d2,d1,k=2); good=[a for a,b in m if a.distance<0.75*b.distance]
src=np.float32([k2[a.queryIdx].pt for a in good]); dst=np.float32([k1[a.trainIdx].pt for a in good])
M,inl=cv2.estimateAffinePartial2D(src,dst,method=cv2.RANSAC,ransacReprojThreshold=4)
print('matches',len(good),'inliers',int(inl.sum()),'M',np.round(M,4).tolist())
w=cv2.warpAffine(n,M,(d.shape[1],d.shape[0]),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
cv2.imwrite(sys.argv[3],w)
