# A1 Fitness — asset inventory

Built 2026-11-28. All photos are illustrative stock, NOT A1 Fitness's own photos
(A1's Instagram is login-walled; no verified A1 photos were obtainable).
No reference sports photos are used anywhere in this build.

## Photos (Pexels, free stock — found via Pexels "dark gym" search, 2026-11-28)
Downloaded at 1920px wide (hero + gallery cropped 1920x1080 via Pexels CDN fit=crop).

| File | Pexels photo | What it shows | Source URL used |
|---|---|---|---|
| hero-1.jpg | 1552252 | Lone barbell in an empty, dimly lit gym | https://images.pexels.com/photos/1552252/pexels-photo-1552252.jpeg?auto=compress&cs=tinysrgb&w=1920 |
| hero-2.jpg | 29392546 | Dark gym, mirrored weight machines, neon lighting | https://images.pexels.com/photos/29392546/pexels-photo-29392546.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop |
| hero-3.jpg | 4753890 | Dark, atmospheric gym interior with weights | https://images.pexels.com/photos/4753890/pexels-photo-4753890.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop |
| hero-4.jpg | 39259261 | Silhouette of a man weightlifting in a dark gym | https://images.pexels.com/photos/39259261/pexels-photo-39259261.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop |
| about-1.jpg | 14289784 | Close-up of heavy dumbbells on a rack, dim gym | https://images.pexels.com/photos/14289784/pexels-photo-14289784.jpeg?auto=compress&cs=tinysrgb&w=1920 |
| about-2.jpg | 35540076 | Athletic man working out in a modern gym with weights | https://images.pexels.com/photos/35540076/pexels-photo-35540076.jpeg?auto=compress&cs=tinysrgb&w=1920 |
| about-3.jpg | 7690454 | Single dumbbell on gym floor, dramatic red lighting | https://images.pexels.com/photos/7690454/pexels-photo-7690454.jpeg?auto=compress&cs=tinysrgb&w=1920 |
| about-4.jpg | 29667299 | Two muscular men posing in a dimly lit gym | https://images.pexels.com/photos/29667299/pexels-photo-29667299.jpeg?auto=compress&cs=tinysrgb&w=1920 |
| about-5.jpg | 32695892 | Two confident women in gym sportswear | https://images.pexels.com/photos/32695892/pexels-photo-32695892.jpeg?auto=compress&cs=tinysrgb&w=1920 |
| gallery.jpg | 29392549 | Modern gym interior, dumbbell rack and staircase | https://images.pexels.com/photos/29392549/pexels-photo-29392549.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop |

Source search page: https://www.pexels.com/search/dark%20gym/ (fetched 2026-11-28).
All 10 verified on disk as valid JPEGs (1920px wide).

## Fonts
- `assets/fonts/dharma-gothic-c-700.woff2` — Adobe Typekit kit ica2qub, weight 700
  https://use.typekit.net/af/8d0154/00000000000000007735c166/30/l?primer=7cdcb44be4a7db8877ffa5c0007b8dd865b3bbc383831fe2ea177f62257a9191&fvd=n7&v=3
- `assets/fonts/dharma-gothic-c-800.woff2` — same kit, weight 800
  https://use.typekit.net/af/e026d3/00000000000000007735c174/30/l?primer=7cdcb44be4a7db8877ffa5c0007b8dd865b3bbc383831fe2ea177f62257a9191&fvd=n8&v=3
- `assets/fonts/dharma-gothic-c-900.woff2` — same kit, weight 900
  https://use.typekit.net/af/478a30/00000000000000007735c178/30/l?primer=7cdcb44be4a7db8877ffa5c0007b8dd865b3bbc383831fe2ea177f62257a9191&fvd=n9&v=3
- Body font: "Helvetica Now Display" is NOT obtainable as a file (commercial font, no
  public woff2). The build uses the stack `"Helvetica Now Display", Helvetica, Arial, sans-serif`
  — on machines without it installed, Helvetica/Arial renders. FLAGGED.

## Vendored libraries (all local, zero runtime CDN)
Copied from the reference mirror's cdn/ folder (the reference's own CDN copies):
- `assets/vendor/gsap.min.js` — GSAP 3.12.3 (cdnjs)
- `assets/vendor/ScrollTrigger.min.js` — GSAP 3.12.3
- `assets/vendor/Flip.min.js` — GSAP 3.12.3
- `assets/vendor/CustomEase.min.js` — GSAP 3.12.3
- `assets/vendor/lenis.min.js` — Lenis 1.1.18 (unpkg)
- `assets/vendor/SplitType.min.js` — SplitType 0.3.4 (unpkg)

## Logo
No logo image invented. The "A1" mark is typographic (dharma-gothic-c 900) in the
loader and the nav tile, plus an inline-SVG data-URI favicon with the same "A1".
