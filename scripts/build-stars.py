#!/usr/bin/env python3
"""Repack the magnitude-limited XHIP extract into public/astro/stars.bin.

Input is d3-celestial's stars.6.json (GeoJSON, J2000, V <= 6), whose positions
come from XHIP (Anderson & Francis 2012, VizieR V/137D), itself built on the
ESA Hipparcos Catalogue. GeoJSON longitude is RA folded into [-180, 180];
this restores RA to [0, 360].

  curl -fsSL -o /tmp/stars.6.json \\
    https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data/stars.6.json
  python3 scripts/build-stars.py /tmp/stars.6.json public/astro/stars.bin

Milky Way WebPs (not built here; needs the ESO JPEG and ffmpeg):

  curl -fsSL -o /tmp/eso0932a.jpg https://cdn.eso.org/images/large/eso0932a.jpg
  ffmpeg -y -i /tmp/eso0932a.jpg -vf "scale=4096:2048:flags=lanczos,gblur=sigma=3.2" \\
    -c:v libwebp -quality 82 public/astro/mw-4096.webp
  ffmpeg -y -i /tmp/eso0932a.jpg -vf "scale=1024:512:flags=lanczos,gblur=sigma=1.1" \\
    -c:v libwebp -quality 72 public/astro/mw-1024.webp
"""
import json, math, struct, sys

def eq_to_gal(ra_deg, dec_deg):
    ra, dec = math.radians(ra_deg), math.radians(dec_deg)
    l_ncp = math.radians(122.931918)
    ra_ngp = math.radians(192.859481)
    dec_ngp = math.radians(27.128251)
    sinb = math.sin(dec) * math.sin(dec_ngp) + math.cos(dec) * math.cos(dec_ngp) * math.cos(ra - ra_ngp)
    b = math.asin(max(-1.0, min(1.0, sinb)))
    y = math.cos(dec) * math.sin(ra - ra_ngp)
    x = math.sin(dec) * math.cos(dec_ngp) - math.cos(dec) * math.sin(dec_ngp) * math.cos(ra - ra_ngp)
    l = (l_ncp - math.atan2(y, x)) % (2 * math.pi)
    return math.degrees(l), math.degrees(b)

def main():
    src, dst = sys.argv[1], sys.argv[2]
    feats = json.load(open(src))["features"]
    stars, missing = [], 0
    for f in feats:
        lon, dec = f["geometry"]["coordinates"]
        ra = float(lon)
        if ra < 0:
            ra += 360.0
        bv = f["properties"].get("bv")
        if bv is None or bv == "":
            bv, missing = 0.40, missing + 1
        else:
            bv = float(bv)
        stars.append((float(f["properties"]["mag"]), ra, float(dec), bv, int(f["id"])))
    stars.sort()
    sir = next(s for s in stars if s[4] == 32349)
    gal = eq_to_gal(sir[1], sir[2])
    assert abs(gal[0] - 227.23) < 0.05 and abs(gal[1] + 8.89) < 0.05, gal
    buf = bytearray()
    buf += struct.pack("<II", 0x31525453, len(stars))
    for mag, ra, dec, bv, hip in stars:
        buf += struct.pack(
            "<Hhhh",
            max(0, min(65535, int(round(ra / 360.0 * 65535)))),
            max(-32767, min(32767, int(round(dec / 90.0 * 32767)))),
            max(-32768, min(32767, int(round(mag * 100)))),
            max(-32768, min(32767, int(round(bv * 100)))),
        )
    open(dst, "wb").write(buf)
    print(f"wrote {len(stars)} stars ({missing} default B-V), {len(buf)} bytes")
    print(f"Sirius HIP {sir[4]} V {sir[0]} RA {sir[1]:.2f} Dec {sir[2]:.2f} gal {gal[0]:.2f} {gal[1]:.2f}")

if __name__ == "__main__":
    main()
