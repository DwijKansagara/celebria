# Celebria · Milestone Celebration Platform

**Celebria** is an immersive botanical digital experience platform engineered for personalized milestone celebrations. Designed with sculptural procedural botanical art, custom WebGL fluid/noise post-processing shaders, and a glassmorphic interface inspired by Active Theory's tactile atmosphere.

---

## Architecture & Reusable Recipient Registry

Celebria is built to be reusable across multiple recipients without modifying core UI components or hardcoding personal identities.

### 1. Recipient Configuration File
All recipient identities, display names, welcome messages, flower preferences, and theme preferences reside strictly in:
`src/config/recipients.ts`

```typescript
export interface RecipientProfile {
  id: string;
  username: string;          // Matched case-insensitively with whitespace trimmed
  displayName: string;       // Shown in personalized confirmation
  welcomeHeadline: string;   // Dynamic headline upon entry
  confirmationMessage: string;
  subtext?: string;
  preferredFlower?: 'rose' | 'lily' | 'sunflower' | 'tulip' | 'orchid' | 'peony';
  preferredTheme?: 'light' | 'dark' | 'system';
}
```

### 2. How to Add Another Recipient Later
To configure a second recipient (or more) in the future:
1. Open [`src/config/recipients.ts`](src/config/recipients.ts).
2. Append a new profile object to the `RECIPIENTS` array:
   ```typescript
   {
     id: 'rec_alex_2026',
     username: 'alex.rivera',
     displayName: 'Alex',
     welcomeHeadline: 'Welcome, Alex.',
     confirmationMessage: 'Your birthday celebration is being prepared.',
     subtext: 'A custom sensory journey will unveil on your celebration day.',
     preferredFlower: 'sunflower',
     preferredTheme: 'dark',
   }
   ```
3. Run `npm test` and `npm run build` to verify resolution.
4. Deploy the updated build. The universal entry form will immediately recognize the new handle without any component refactoring.

### 3. Security & Access Posture
- **Personalized Gate vs Authentication**: Phase 1 serves as a personalized entry gate. A known handle is not a confidential credential. Private birthday milestone content introduced in future phases must be secured with appropriate server-enforced access controls prior to publication.
- **Zero Public Directory**: The platform does not display a public list of recipients or suggest matching usernames after an incorrect entry.
- **Zero Confidential Retention**: No private birth dates, passwords, or financial data are stored in the frontend repository or local storage.

---

## Botanical Visual Direction

- **6 Distinct Anatomical Silhouettes**:
  - **Rose**: Multi-layered spiral whorl petals with natural thorns and serrated leaflets.
  - **Lily**: Star-shaped reflexed petals with protruding stamens and golden pollen anthers.
  - **Sunflower**: Central Fibonacci seed disc encircled by 24 radiant pointed ray florets.
  - **Tulip**: Upright satin cup with overlapping tepals and erect stem.
  - **Orchid**: Bilateral symmetrical Phalaenopsis moth architecture with three-lobed labellum and crested callus.
  - **Peony**: Opulent ruffled globe of densely frilled pompom petals.
- **WebGL Atmospheric Shaders**:
  - Full-screen Simplex noise fluid displacement.
  - Atmospheric drifting spore/pollen particles.
  - Tactile film grain noise strictly confined to the background layer.
  - Gentle breathing motion with pointer-responsive parallax.
  - Graceful CSS fallback for unsupported devices or WebGL context loss.
  - Automatic pause when page tab is hidden.

---

## Local Development & Validation

```bash
# Install dependencies
npm install

# Run unit tests
npm test

# Production build
npm run build

# Preview build locally
npm run preview
```

---

## Deployment Information

- **Production URL**: https://celebria.antideploy.app
- **AntiDeploy Application ID**: `5bd624e1-87fe-423d-9c3f-6c1b3ffcd133`
- **License**: MIT
