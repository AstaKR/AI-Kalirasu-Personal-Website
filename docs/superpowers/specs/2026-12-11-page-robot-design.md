# Page robot: design (approved 11 Dec 2026)

## Intent
Kalirasu wants a 3D character that lives on the website pages, not only inside the chat, so recruiters feel the site is modern and alive. He chose a robot.

## Approaches
- **Robot on the page (chosen).** The free CC0 "RobotExpressive" model (Tomás Laulhé / Quaternius, morph targets by Don McCurdy) has 14 moves, including wave, thumbs-up, jump, nod and dance.
- **Fox on the page.** It is already built, but it only has 3 moves (look around, walk, run), so it can't wave or point.
- **Both.** Robot on the page and fox in the chat. This costs a second model download. Not chosen as the page character, but the chat keeps the fox for now (see below).

## What visitors get
- **Where it stands:** a small robot just above the "Ask AI Kalirasu" button at the bottom-right. About 160 px tall on desktop and about 90 px on phones.
- **Reactions to scrolling.** When the section in view changes, it walks a few steps across its spot and turns back to face the visitor, then reacts:
  - top: Wave
  - about, experience, services: Yes (nod)
  - projects, products: ThumbsUp
  - hire, contact: Jump
- **Idle:** after 25 s with no section change, it dances once (3.3 s).
- **Click (or Enter / Space):** opens the chat. Hovering or focusing it shows an "Ask me" bubble. Accessible name: "Open the AI chat".
- **Hide button:** "Hide robot" hides it and remembers that across visits (localStorage). A small "Show robot" button brings it back.
- **While the chat is open:** it is hidden, because the chat panel covers that corner.
- **Reduced motion:** it stands still in its idle pose and draws a single frame.
- **No WebGL, data saver, or deviceMemory ≤ 2:** it doesn't appear. The rest of the site is unchanged.
- **Loading:** only after the window `load` event and the browser going idle. The 3D code is a separate chunk. Drawing pauses while the tab is hidden.

## Constraints
- Kalirasu's earlier rules still apply: no hospital imagery, keep his portrait, no invented facts, modular components, no deploy until Stage 8.
- **Model:** `public/robot/robot.glb`, 215 KB. It keeps only the 8 moves used (Idle, Walking, Running, Wave, ThumbsUp, Jump, Yes, Dance) and is meshopt-compressed. The original was 464 KB.
- **Credit:** CC0 needs none. A credit line is still added to the README.

## Builder's calls
- **The chat keeps the fox.** It is built and tested, and can be swapped later.
- **The procedural robot in the Panels section stays.** Revisit it if two robots clash.
- **Exact pixel sizes, timings and camera framing** are left to browser checks.
