// Mascota T&T (alien verde con casco) — raymarching SDF, 360° en Y.
// gcc -O3 -march=native -ffast-math -fopenmp mascot.c -o mascot -lm
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { float x, y, z; } v3;
static inline v3 V(float x, float y, float z) { v3 r = {x, y, z}; return r; }
static inline v3 add(v3 a, v3 b) { return V(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline v3 sub(v3 a, v3 b) { return V(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline v3 mul(v3 a, float s) { return V(a.x * s, a.y * s, a.z * s); }
static inline v3 vm(v3 a, v3 b) { return V(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(v3 a, v3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline float len(v3 a) { return sqrtf(dot(a, a)); }
static inline v3 norm(v3 a) { return mul(a, 1.0f / len(a)); }
static inline float clampf(float x, float a, float b) { return x < a ? a : (x > b ? b : x); }
static inline float mixf(float a, float b, float t) { return a + (b - a) * t; }
static inline v3 mixv(v3 a, v3 b, float t) { return add(a, mul(sub(b, a), t)); }
static inline v3 vabs(v3 a) { return V(fabsf(a.x), fabsf(a.y), fabsf(a.z)); }
static inline v3 vmax0(v3 a) { return V(fmaxf(a.x, 0), fmaxf(a.y, 0), fmaxf(a.z, 0)); }
static inline float smoothstep(float a, float b, float x) { float t = clampf((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

static float sdRoundBox(v3 p, v3 b, float r) { v3 q = sub(vabs(p), b); return len(vmax0(q)) + fminf(fmaxf(q.x, fmaxf(q.y, q.z)), 0.0f) - r; }
static float sdCapsule(v3 p, v3 a, v3 b, float r) { v3 pa = sub(p, a), ba = sub(b, a); float h = clampf(dot(pa, ba) / dot(ba, ba), 0, 1); return len(sub(pa, mul(ba, h))) - r; }
static float sdCapsule2(v3 p, v3 a, v3 b, float ra, float rb) { v3 pa = sub(p, a), ba = sub(b, a); float h = clampf(dot(pa, ba) / dot(ba, ba), 0, 1); return len(sub(pa, mul(ba, h))) - mixf(ra, rb, h); }
static float sdSphere(v3 p, float r) { return len(p) - r; }
static float sdEllipsoid(v3 p, v3 r) { float k0 = len(V(p.x / r.x, p.y / r.y, p.z / r.z)); float k1 = len(V(p.x / (r.x * r.x), p.y / (r.y * r.y), p.z / (r.z * r.z))); return k0 * (k0 - 1) / k1; }
static float sdTorusY(v3 p, float R, float r) { float q = sqrtf(p.x * p.x + p.z * p.z) - R; return sqrtf(q * q + p.y * p.y) - r; }
static float sdTorusZ(v3 p, float R, float r) { float q = sqrtf(p.x * p.x + p.y * p.y) - R; return sqrtf(q * q + p.z * p.z) - r; }
static float sdCylX(v3 p, float r, float h) { float d1 = sqrtf(p.y * p.y + p.z * p.z) - r, d2 = fabsf(p.x) - h; return fminf(fmaxf(d1, d2), 0) + len(V(fmaxf(d1, 0), fmaxf(d2, 0), 0)); }
static float sdCylZ(v3 p, float r, float h) { float d1 = sqrtf(p.x * p.x + p.y * p.y) - r, d2 = fabsf(p.z) - h; return fminf(fmaxf(d1, d2), 0) + len(V(fmaxf(d1, 0), fmaxf(d2, 0), 0)); }
static float smin(float a, float b, float k) { float h = clampf(0.5f + 0.5f * (b - a) / k, 0, 1); return mixf(b, a, h) - k * h * (1 - h); }

enum { M_SKIN = 1, M_CAP, M_PHONE, M_SILVER, M_ORANGE, M_EYE, M_BROW, M_MOUTH, M_STRAP, M_CAMW, M_LENS, M_NOSE };

static unsigned char *g_mask; static int g_mw, g_mh;
static float maskAt(float u, float v) { // u,v in [0,1]
  if (u < 0 || u > 1 || v < 0 || v > 1) return 0;
  int x = (int)(u * (g_mw - 1)), y = (int)((1 - v) * (g_mh - 1));
  return g_mask[y * g_mw + x] / 255.0f;
}

static float g_ang;
static const v3 HEAD = {0, 0.60f, 0};
static v3 toObj(v3 p) { float c = cosf(g_ang), s = sinf(g_ang); return V(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }
static v3 toWorld(v3 q) { float c = cosf(g_ang), s = sinf(g_ang); return V(c * q.x + s * q.z, q.y, -s * q.x + c * q.z); }

#define TRY(dist, mm) do { float _d = (dist); if (_d < best) { best = _d; m = (mm); } } while (0)

static float map(v3 p, int *mat) {
  v3 q = toObj(p);
  float best = 1e9f; int m = 0;
  // ---- cuerpo verde (torso + piernas + brazos), unión suave
  float torso = sdEllipsoid(sub(q, V(0, -0.30f, 0)), V(0.33f, 0.40f, 0.25f));
  float legL = sdCapsule2(q, V(-0.15f, -0.55f, 0), V(-0.17f, -1.02f, 0.03f), 0.14f, 0.13f);
  float legR = sdCapsule2(q, V(0.15f, -0.55f, 0), V(0.17f, -1.02f, 0.03f), 0.14f, 0.13f);
  float footL = sdEllipsoid(sub(q, V(-0.18f, -1.08f, 0.06f)), V(0.15f, 0.09f, 0.19f));
  float footR = sdEllipsoid(sub(q, V(0.18f, -1.08f, 0.06f)), V(0.15f, 0.09f, 0.19f));
  float armL = sdCapsule2(q, V(-0.26f, -0.10f, 0.02f), V(-0.52f, -0.30f, 0.22f), 0.10f, 0.085f); // sostiene la cámara
  float armR = sdCapsule2(q, V(0.26f, -0.10f, 0.0f), V(0.50f, -0.52f, 0.08f), 0.10f, 0.08f);
  float handL = sdSphere(sub(q, V(-0.56f, -0.32f, 0.25f)), 0.115f);
  float handR = sdEllipsoid(sub(q, V(0.53f, -0.60f, 0.09f)), V(0.09f, 0.12f, 0.08f));
  float body = smin(torso, fminf(legL, legR), 0.10f);
  body = smin(body, fminf(footL, footR), 0.06f);
  body = smin(body, fminf(armL, armR), 0.08f);
  body = smin(body, fminf(handL, handR), 0.04f);
  float neck = sdCapsule(q, V(0, -0.02f, 0), V(0, 0.22f, 0), 0.17f);
  body = smin(body, neck, 0.06f);
  // cabeza grande
  float head = sdEllipsoid(sub(q, HEAD), V(0.47f, 0.45f, 0.42f));
  float cheek = fminf(sdSphere(sub(q, V(-0.22f, 0.46f, 0.24f)), 0.17f), sdSphere(sub(q, V(0.22f, 0.46f, 0.24f)), 0.17f));
  head = smin(head, cheek, 0.10f);
  TRY(fminf(body, head), M_SKIN);
  // nariz pequeña
  TRY(sdSphere(sub(q, V(0, 0.565f, 0.425f)), 0.022f), M_NOSE);
  // ojos grandes
  TRY(sdEllipsoid(sub(q, V(-0.17f, 0.65f, 0.34f)), V(0.125f, 0.135f, 0.08f)), M_EYE);
  TRY(sdEllipsoid(sub(q, V(0.17f, 0.65f, 0.34f)), V(0.125f, 0.135f, 0.08f)), M_EYE);
  // cejas
  TRY(sdCapsule(q, V(-0.29f, 0.82f, 0.31f), V(-0.09f, 0.85f, 0.37f), 0.032f), M_BROW);
  TRY(sdCapsule(q, V(0.09f, 0.85f, 0.37f), V(0.29f, 0.82f, 0.31f), 0.032f), M_BROW);
  // boca sonriente (segmento de toro)
  {
    v3 mq = sub(q, V(0, 0.54f, 0.395f));
    float tor = sdTorusZ(mq, 0.10f, 0.03f);
    tor = fmaxf(tor, q.y - 0.50f); // solo la curva inferior: sonrisa
    TRY(tor, M_MOUTH);
  }
  // collar metálico
  TRY(sdTorusY(sub(q, V(0, 0.16f, 0)), 0.26f, 0.055f), M_SILVER);
  // gorra/casco superior negro (casquete esférico)
  {
    float shell = fabsf(len(sub(q, HEAD)) - 0.60f) - 0.035f;
    float cap = fmaxf(shell, -(q.y - 0.86f));
    TRY(cap, M_CAP);
  }
  // audífonos
  TRY(sdCylX(sub(q, V(-0.56f, 0.62f, 0)), 0.17f, 0.07f), M_PHONE);
  TRY(sdCylX(sub(q, V(0.56f, 0.62f, 0)), 0.17f, 0.07f), M_PHONE);
  TRY(sdCylX(sub(q, V(-0.64f, 0.62f, 0)), 0.11f, 0.03f), M_SILVER);
  TRY(sdCylX(sub(q, V(0.64f, 0.62f, 0)), 0.11f, 0.03f), M_SILVER);
  // antenas (4) con puntas naranjas
  {
    v3 base[4] = {{-0.25f, 1.08f, 0.12f}, {0.25f, 1.08f, 0.12f}, {-0.52f, 0.92f, 0.02f}, {0.52f, 0.92f, 0.02f}};
    v3 tip[4] = {{-0.30f, 1.40f, 0.14f}, {0.30f, 1.40f, 0.14f}, {-0.62f, 1.22f, 0.02f}, {0.62f, 1.22f, 0.02f}};
    for (int i = 0; i < 4; i++) {
      TRY(sdCapsule(q, base[i], tip[i], 0.018f), M_SILVER);
      TRY(sdSphere(sub(q, add(tip[i], V(0, 0.05f, 0))), 0.07f), M_ORANGE);
    }
  }
  // tirantes negros sobre el torso
  {
    float off = sdEllipsoid(sub(q, V(0, -0.30f, 0)), V(0.345f, 0.415f, 0.265f));
    float slab = fminf(fabsf(q.x - 0.19f), fabsf(q.x + 0.19f)) - 0.035f;
    float st = fmaxf(fmaxf(off, slab), fmaxf(-(q.y + 0.62f), q.y - 0.02f));
    TRY(st, M_STRAP);
  }
  // cámara de seguridad en la mano izquierda
  {
    v3 c = V(-0.62f, -0.02f, 0.30f);
    TRY(sdCapsule(q, V(-0.57f, -0.40f, 0.26f), V(-0.60f, -0.08f, 0.29f), 0.035f), M_CAMW); // mango
    TRY(sdRoundBox(sub(q, c), V(0.16f, 0.07f, 0.10f), 0.05f), M_CAMW);                    // cuerpo
    TRY(sdRoundBox(sub(q, add(c, V(0.02f, 0.11f, -0.01f))), V(0.17f, 0.012f, 0.12f), 0.02f), M_CAMW); // visera
    TRY(sdCylZ(sub(q, add(c, V(-0.02f, -0.01f, 0.15f))), 0.075f, 0.03f), M_LENS);          // lente
    TRY(sdCapsule(q, add(c, V(0.06f, 0.10f, -0.06f)), add(c, V(0.05f, 0.33f, -0.07f)), 0.014f), M_CAMW);
    TRY(sdCapsule(q, add(c, V(0.13f, 0.10f, -0.06f)), add(c, V(0.14f, 0.33f, -0.07f)), 0.014f), M_CAMW);
  }
  if (mat) *mat = m;
  return best;
}

static v3 calcNormal(v3 p) {
  const float e = 0.0008f;
  v3 k1 = V(1, -1, -1), k2 = V(-1, -1, 1), k3 = V(-1, 1, -1), k4 = V(1, 1, 1);
  v3 n = add(add(mul(k1, map(add(p, mul(k1, e)), 0)), mul(k2, map(add(p, mul(k2, e)), 0))),
             add(mul(k3, map(add(p, mul(k3, e)), 0)), mul(k4, map(add(p, mul(k4, e)), 0))));
  return norm(n);
}
static float ao(v3 p, v3 n) { float occ = 0, sca = 1; for (int i = 0; i < 5; i++) { float h = 0.01f + 0.08f * i; float d = map(add(p, mul(n, h)), 0); occ += (h - d) * sca; sca *= 0.8f; } return clampf(1 - 2.5f * occ, 0, 1); }
static float softshadow(v3 ro, v3 rd) { float res = 1, t = 0.02f; for (int i = 0; i < 48 && t < 4; i++) { float h = map(add(ro, mul(rd, t)), 0); if (h < 0.0008f) return 0.2f; res = fminf(res, 10 * h / t); t += clampf(h, 0.01f, 0.2f); } return clampf(res, 0.2f, 1); }

static v3 envColor(v3 r) {
  return r.y > 0 ? mixv(V(0.30f, 0.45f, 0.75f), V(1.0f, 1.0f, 1.0f), powf(r.y, 0.6f))
                 : mixv(V(0.30f, 0.45f, 0.75f), V(0.04f, 0.06f, 0.10f), powf(-r.y, 0.5f));
}

static void shade(v3 ro, v3 rd, float *out) {
  out[0] = out[1] = out[2] = out[3] = 0;
  v3 C = V(0, 0.18f, 0); const float R = 1.65f;
  v3 oc = sub(ro, C); float b = dot(oc, rd), cc = dot(oc, oc) - R * R, disc = b * b - cc;
  if (disc < 0) return;
  float t = -b - sqrtf(disc), tmax = -b + sqrtf(disc); if (t < 0) t = 0;
  int mat = 0, hit = 0;
  for (int i = 0; i < 200 && t < tmax; i++) { float d = map(add(ro, mul(rd, t)), &mat); if (d < 0.0005f * t) { hit = 1; break; } t += d * 0.85f; }

  // vidrio del casco: esfera analítica (parte inferior a la gorra)
  float glassA = 0; v3 glassC = V(0, 0, 0);
  {
    v3 o2 = sub(ro, HEAD); float GR = 0.60f; float b2 = dot(o2, rd), c2 = dot(o2, o2) - GR * GR, d2 = b2 * b2 - c2;
    if (d2 > 0) {
      float tg = -b2 - sqrtf(d2);
      v3 pg = add(ro, mul(rd, tg));
      if (tg > 0 && (!hit || tg < t) && pg.y < 0.86f && pg.y > 0.22f) {
        v3 ng = norm(sub(pg, HEAD));
        float fr = 0.06f + 0.94f * powf(1 - clampf(dot(ng, mul(rd, -1)), 0, 1), 4);
        v3 L1 = norm(V(-0.6f, 0.8f, 0.7f));
        float sp = powf(clampf(dot(ng, norm(sub(L1, rd))), 0, 1), 700) * 1.2f;
        v3 r = sub(rd, mul(ng, 2 * dot(rd, ng)));
        glassC = add(mul(envColor(r), fr * 0.8f), V(sp, sp, sp));
        glassA = clampf(fr * 0.7f + sp, 0, 1);
      }
    }
  }
  if (!hit) {
    if (glassA > 0) { out[0] = glassC.x / fmaxf(glassA, 1e-3f); out[1] = glassC.y / fmaxf(glassA, 1e-3f); out[2] = glassC.z / fmaxf(glassA, 1e-3f); out[3] = glassA; }
    return;
  }
  v3 p = add(ro, mul(rd, t));
  v3 n = calcNormal(p);
  v3 q = toObj(p), nq = toObj(n);
  v3 L1 = norm(V(-0.6f, 0.8f, 0.7f)), L2 = norm(V(0.9f, 0.3f, -0.5f)), L3 = norm(V(0.2f, -0.5f, 0.8f));
  float occ = ao(p, n);
  v3 base = V(0.5f, 0.5f, 0.5f); float spec = 0.4f, shin = 40, refl = 0.1f, wrap = 0;
  switch (mat) {
    case M_SKIN: base = V(0.40f, 0.86f, 0.34f); spec = 0.35f; shin = 30; refl = 0.08f; wrap = 0.35f;
      // decal T&T en el pecho
      if (nq.z > 0.2f) { float a = maskAt((q.x + 0.25f) / 0.50f, (q.y + 0.43f) / 0.21f); base = mixv(base, V(0.96f, 0.98f, 0.96f), a); }
      break;
    case M_CAP: base = V(0.05f, 0.055f, 0.065f); spec = 1.0f; shin = 120; refl = 0.30f;
      if (nq.z > 0.2f) { float a = maskAt((q.x + 0.24f) / 0.48f, (q.y - 0.95f) / 0.20f); if (a > 0) { base = mixv(base, V(0.95f, 0.97f, 0.95f), a); refl *= (1 - a); } }
      break;
    case M_PHONE: base = V(0.08f, 0.08f, 0.09f); spec = 0.9f; shin = 80; refl = 0.25f; break;
    case M_SILVER: base = V(0.55f, 0.57f, 0.60f); spec = 1.2f; shin = 120; refl = 0.55f; break;
    case M_ORANGE: base = V(0.95f, 0.48f, 0.25f); spec = 0.8f; shin = 90; refl = 0.12f; break;
    case M_BROW: base = V(0.05f, 0.05f, 0.05f); spec = 0.2f; break;
    case M_MOUTH: base = V(0.55f, 0.06f, 0.08f); spec = 0.6f; shin = 60; break;
    case M_NOSE: base = V(0.22f, 0.55f, 0.22f); spec = 0.2f; break;
    case M_STRAP: base = V(0.09f, 0.09f, 0.10f); spec = 0.5f; shin = 50; refl = 0.1f; break;
    case M_CAMW: base = V(0.92f, 0.93f, 0.94f); spec = 0.8f; shin = 90; refl = 0.15f; break;
    case M_LENS: base = V(0.02f, 0.02f, 0.03f); spec = 1.5f; shin = 200; refl = 0.6f; break;
    case M_EYE: {
      // iris marrón, pupila negra, brillo blanco (coordenadas locales del ojo)
      float ex = q.x > 0 ? q.x - 0.17f : q.x + 0.17f, ey = q.y - 0.65f;
      float r = sqrtf(ex * ex + ey * ey);
      base = mixv(V(0.02f, 0.015f, 0.01f), V(0.42f, 0.20f, 0.07f), smoothstep(0.04f, 0.08f, r));
      base = mixv(base, V(0.05f, 0.03f, 0.02f), smoothstep(0.10f, 0.12f, r));
      spec = 1.6f; shin = 220; refl = 0.35f;
      float hl = sqrtf((ex + 0.03f) * (ex + 0.03f) + (ey - 0.035f) * (ey - 0.035f));
      if (nq.z > 0.3f && hl < 0.026f) base = V(1, 1, 1);
    } break;
  }
  float sh = softshadow(add(p, mul(n, 0.004f)), L1);
  float d1 = clampf((dot(n, L1) + wrap) / (1 + wrap), 0, 1) * mixf(sh, 1, wrap * 0.5f);
  float d2 = clampf(dot(n, L2), 0, 1), d3 = clampf(dot(n, L3), 0, 1);
  float amb = 0.5f + 0.5f * n.y;
  float s1 = powf(clampf(dot(n, norm(sub(L1, rd))), 0, 1), shin) * spec * sh;
  float fres = powf(1 - clampf(dot(n, mul(rd, -1)), 0, 1), 4);
  v3 r = sub(rd, mul(n, 2 * dot(rd, n)));
  v3 lin = V(0, 0, 0);
  lin = add(lin, mul(V(1.0f, 0.97f, 0.92f), 1.1f * d1));
  lin = add(lin, mul(V(0.25f, 0.5f, 1.0f), 0.7f * d2));
  lin = add(lin, mul(V(0.5f, 0.6f, 0.7f), 0.25f * d3));
  lin = add(lin, mul(V(0.32f, 0.38f, 0.5f), 0.6f * amb * occ));
  v3 col = vm(base, lin);
  col = add(col, mul(V(1, 1, 1), s1));
  col = add(col, mul(envColor(r), (refl + fres * 0.35f) * occ));
  col = add(col, mul(V(0.2f, 0.5f, 1.0f), fres * 0.25f));
  col = V(col.x / (1 + col.x * 0.3f), col.y / (1 + col.y * 0.3f), col.z / (1 + col.z * 0.3f));
  // vidrio encima
  col = add(mul(col, 1 - glassA), glassC);
  out[0] = col.x; out[1] = col.y; out[2] = col.z; out[3] = 1;
}

int main(int argc, char **argv) {
  int W = argc > 1 ? atoi(argv[1]) : 640, N = argc > 2 ? atoi(argv[2]) : 96, only = argc > 3 ? atoi(argv[3]) : -1;
  const char *dir = argc > 4 ? argv[4] : "raw";
  FILE *mf = fopen("tt.pgm", "rb"); char hdr[3]; int mx;
  if (fscanf(mf, "%2s %d %d %d", hdr, &g_mw, &g_mh, &mx) != 4) return 1; fgetc(mf);
  g_mask = malloc(g_mw * g_mh); if (fread(g_mask, 1, g_mw * g_mh, mf) != (size_t)(g_mw * g_mh)) return 1; fclose(mf);
  int H = W; const int SS = 2;
  float *buf = malloc(sizeof(float) * W * H * 4); unsigned char *img = malloc(W * H * 5);
  for (int f = 0; f < N; f++) {
    if (only >= 0 && f != only) continue;
    g_ang = -2.0f * (float)M_PI * f / N;
    v3 ro = V(0, 0.42f, 3.75f), ta = V(0, 0.16f, 0);
    v3 ww = norm(sub(ta, ro)), uu = norm(V(-ww.z, 0, ww.x));
    v3 vv = V(uu.y * ww.z - uu.z * ww.y, uu.z * ww.x - uu.x * ww.z, uu.x * ww.y - uu.y * ww.x);
    if (vv.y < 0) vv = mul(vv, -1);
    float fov = 2.0f;
#pragma omp parallel for schedule(dynamic, 4)
    for (int y = 0; y < H; y++)
      for (int x = 0; x < W; x++) {
        float acc[4] = {0};
        for (int sy = 0; sy < SS; sy++) for (int sx = 0; sx < SS; sx++) {
          float px = (2.0f * (x + (sx + 0.5f) / SS) - W) / H;
          float py = -(2.0f * (y + (sy + 0.5f) / SS) - H) / H;
          v3 rd = norm(add(add(mul(uu, px), mul(vv, py)), mul(ww, fov)));
          float o[4]; shade(ro, rd, o);
          acc[0] += o[0] * o[3]; acc[1] += o[1] * o[3]; acc[2] += o[2] * o[3]; acc[3] += o[3];
        }
        float a = acc[3] / (SS * SS), *bb = buf + (y * W + x) * 4;
        bb[3] = a; for (int k = 0; k < 3; k++) bb[k] = acc[3] > 0 ? acc[k] / acc[3] : 0;
      }
    for (int i = 0; i < W * H; i++) {
      for (int k = 0; k < 3; k++) img[i * 5 + k] = (unsigned char)(powf(clampf(buf[i * 4 + k], 0, 1), 1 / 1.1f) * 255 + 0.5f);
      img[i * 5 + 3] = (unsigned char)(clampf(buf[i * 4 + 3], 0, 1) * 255 + 0.5f); img[i * 5 + 4] = 0;
    }
    char name[256]; snprintf(name, sizeof name, "%s/f%03d.raw", dir, f);
    FILE *fp = fopen(name, "wb"); fwrite(img, 1, W * H * 5, fp); fclose(fp);
  }
  return 0;
}
