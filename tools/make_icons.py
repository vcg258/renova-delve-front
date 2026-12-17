"""사이트 아이콘 생성기.

위는 밤하늘과 금빛 왕관(인간 왕국), 아래는 마계의 땅에 붉게 거꾸로 비친 왕관이다.
배경 그림(AtmosphereFX)의 지평선 반사 구도를 16x16으로 줄였다.

    python tools/make_icons.py public build    # public/에 아이콘 4개
    python tools/make_icons.py <폴더> preview  # 원형 잘림 미리보기
"""
import struct,zlib,sys,os
rgba=lambda h:tuple(int(h.lstrip('#')[i:i+2],16) for i in (0,2,4))+(255,)
SKY,EARTH='#1b1730','#1e0b10'
crown=["g....gg....g",
       "gg..gggg..gg",
       "gggggrrggggg",
       "gggggrrggggg",
       "GGGGGGGGGGGG"]
up={'g':'#f0cf62','G':'#b8902e','r':'#e0483c'}
down={'g':'#5c1d1f','G':'#401517','r':'#b0362e'}
g=[[rgba(SKY if y<8 else EARTH)]*16 for y in range(16)]
for i,row in enumerate(crown):
    for x,ch in enumerate(row):
        if ch=='.':continue
        g[3+i][2+x]=rgba(up[ch]); g[13-i][2+x]=rgba(down[ch])
def render(sc,pad=0,circle=False,bg=None):
    n=16*sc+2*pad;img=[[bg or g[0][0]]*n for _ in range(n)]
    for y in range(n):
        for x in range(n):
            gy,gx=(y-pad)//sc,(x-pad)//sc
            if 0<=gy<16 and 0<=gx<16 and 0<=y-pad<16*sc and 0<=x-pad<16*sc: img[y][x]=g[gy][gx]
            if circle and (x+.5-n/2)**2+(y+.5-n/2)**2>(n/2)**2: img[y][x]=(255,255,255,255)
    return n,img
def png(n,img):
    raw=b''.join(b'\x00'+bytes(v for p in r for v in p) for r in img)
    c=lambda t,dd: struct.pack('>I',len(dd))+t+dd+struct.pack('>I',zlib.crc32(t+dd)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',n,n,8,6,0,0,0))+c(b'IDAT',zlib.compress(raw,9))+c(b'IEND',b'')
out=sys.argv[1]
if sys.argv[2]=='preview':
    # 원형 잘림 미리보기(흰 바탕 = 구글 검색 결과)
    open(os.path.join(out,'prev_circle.png'),'wb').write(png(*render(12,circle=True)))
    open(os.path.join(out,'prev_16.png'),'wb').write(png(*render(1)))
else:
    # 애플 아이콘의 여백은 아래 땅색이 아니라 하늘색으로 두면 경계가 어긋나므로 확대만 한다
    for name,sc in [('favicon-48.png',3),('favicon-192.png',12)]:
        open(os.path.join(out,name),'wb').write(png(*render(sc)))
    # 180px: 11배(176) + 위아래 2px은 각각 하늘·땅색
    n,img=render(11,pad=2)
    for y in range(n):
        for x in range(n):
            if y<2: img[y][x]=rgba(SKY)
            elif y>=n-2: img[y][x]=rgba(EARTH)
            elif x<2 or x>=n-2: img[y][x]=g[min(15,(y-2)//11)][0]
    open(os.path.join(out,'apple-touch-icon.png'),'wb').write(png(n,img))
    ents=[png(*render(s)) for s in (1,2,3)];sizes=(16,32,48)
    hdr=struct.pack('<HHH',0,1,3);off=6+48;dirs=b'';data=b''
    for s,b in zip(sizes,ents):
        dirs+=struct.pack('<BBBBHHII',s,s,0,0,1,32,len(b),off+len(data));data+=b
    open(os.path.join(out,'favicon.ico'),'wb').write(hdr+dirs+data)
