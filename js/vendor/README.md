# Vendor files

- `three.min.js`: [three.js](https://threejs.org) r187 (MIT License, see `three-LICENSE.txt`), a smaller
  build containing only the parts the 3D brain uses (renderer, materials, OrbitControls, RoomEnvironment,
  mergeVertices). It was made once with esbuild from the `three` npm package; it is not edited by hand.

## How to rebuild it (only if the 3D brain needs another three.js part)

1. In an empty folder outside the website: `npm install three@0.187.0 esbuild`
2. Save this as `three-entry.js` (add any extra parts to the lists):

   ```js
   export {
     WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, DirectionalLight, HemisphereLight,
     Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, Color, Vector2, Vector3, Quaternion, Raycaster,
     BufferGeometry, BufferAttribute, Float32BufferAttribute, IcosahedronGeometry, PlaneGeometry,
     CanvasTexture, NeutralToneMapping, REVISION,
   } from "three";
   export { OrbitControls } from "three/addons/controls/OrbitControls.js";
   export { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
   import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
   export const BufferGeometryUtils = { mergeVertices };
   ```

3. `npx esbuild three-entry.js --bundle --minify --format=esm --legal-comments=inline --outfile=three.min.js`
4. Copy `three.min.js` here, then run `npm run check`.
