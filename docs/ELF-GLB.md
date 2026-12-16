# Optional: a sculpted 3D Elf (.glb)

The shapes Elf in src/components/Elf3D.tsx works with no model file. A sculpted
model can drop in with no code change.

## 1. Make the model (Meshy or Tripo. image to 3D)

- Upload public/art/elf-detective.png (front view on a plain background).
- Prompt: "Stylised chibi Christmas detective elf. big head. brown hair. green deerstalker hat with red bow and holly. red coat with cream fur trim. green cape. brown belt with gold buckle. brown gloves and boots. magnifying glass in right hand. red wax stamp in left hand. soft matte hand painted look. standing A pose. facing camera."
- Settings: low poly or "game ready". target 8k to 15k triangles. textures 1024. PBR off or matte.
- Auto rig (Meshy Animate or Tripo Rig. humanoid). Add 4 clips and rename them exactly:
  - idle: breathing and a small weight shift. loops.
  - thinking: right arm raises the glass to the eye and sweeps. loops.
  - stamp: crouch. hop. slam the left hand down. about 1.1 s. plays once.
  - throw: wind the left arm back then throw forward. about 0.9 s. plays once.
- Export .glb with Draco or meshopt off (plain GLTFLoader). Aim under 1.5 MB.

## 2. Drop it in

1. Save it as public/models/elf.glb
2. In Vercel and .env.local add NEXT_PUBLIC_ELF_GLB=/models/elf.glb
3. Redeploy. The model is scaled to the same height and placed on the same
   shadow. Its clips play on the same moods. The hop. squash. lean and look
   around still come from the code. If the file fails to load the shapes Elf
   shows. With Reduce Motion or no WebGL the drawn Elf shows.
