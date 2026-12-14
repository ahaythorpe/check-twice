# Layered hero scenes

Exported on 14 Dec 2026 from Bella's Claude Design canvas "Check Twice regional themes" (pages: USA winter day. UK winter evening. Australia sunny. World night globe. Scene tokens).

Each `*-Phone.dc.html` (375 by 812) and `*-Laptop.dc.html` (1440 by 900) is one full scene made of six stacked layers. each its own `<svg>`: 1 sky. 2 far background. 3 mid ground. 4 hero object. 5 foreground. 6 particles. The `*-Still-*` files are the same scene for people who prefer reduced motion. `SceneTokens.dc.html` is the colour sheet. These are design sources: read them. never serve them.

| Prefix | Theme (`data-theme`) | Scene |
| --- | --- | --- |
| `Us-` | `us` | Winter day: blue sky. snow hills. cabin. detailed tree. falling snow |
| `Uk-` | `uk` | Cosy winter evening: dusk. village. tree lit. post box and lamp |
| `Au-` | `au` | Sunny Christmas: sun. sea. beach tree and surfboard. gum leaves |
| `Wd-` | `world` | Night globe: aurora. globe with towns. sleigh and moon |

## Motion notes from the canvas (per layer)

| Layer | Parallax | USA | UK | Australia | World |
| --- | --- | --- | --- | --- | --- |
| 1 Sky | 0 | Still | Still | Sun rays turn once every 120 s. glow pulses 4.5 s | Still |
| 2 Far | 0.15 | Clouds and far hills drift 8 px over 40 s | Village drifts 8 px over 40 s. window lights breathe 5 s | Clouds and headland drift 8 px over 40 s | Aurora ribbons sway 30 px and skew 6 deg over 14 s and 19 s |
| 3 Mid | 0.3 | Drift 14 px over 30 s. window glow breathes 5 s | Drift 14 px over 30 s. chimney smoke rises 12 px and fades over 6 s | Three wave lines slide 30 to 60 px over 6 to 11 s | Globe drifts 14 px over 30 s. town lights twinkle 2.8 s |
| 4 Hero | 0.5 | Tree sways 0.6 deg from its base over 9 s. lights twinkle 2.8 s. star glow pulses 4.5 s | Tree sways 0.6 deg over 9 s. glow pulses 4.5 s. lights twinkle 2.8 s | Tree and surfboard sway 0.5 deg over 9 s. lights twinkle 2.8 s | Sleigh and moon float 8 px over 6 s and drift 20 px over 30 s |
| 5 Fore | 0.8 | Drift 22 px over 24 s | Post box and lamp drift 22 px over 24 s. lamp halo breathes 4 s | Gum leaves sway 1.5 deg from the top corner over 7 s. sand edge drifts 22 px over 24 s | Rim corners drift 22 px over 24 s. window glow breathes 5 s |
| 6 Particles | none | Two snow sizes fall one screen height over 28 s with 10 px sway | Light snow falls one screen over 36 s. brass sparkles twinkle 2.8 s | Heat shimmer lines slide 12 px and fade over 3.2 s. sun motes twinkle 2.8 s | Sparkles twinkle 2.8 s. a shooting star crosses once every 12 s |

Reduced motion: every layer is held still at its centre with lights on. Snow and sparkles are frozen in place. Heat shimmer and the shooting star are hidden.
