# Third-party licences

The 3D viewer of this site (src/viewer/tp/, since 16/12/2026) runs on open-source software published by others.
It is used as published (installed from npm, never copied into this repository, never republished by us) and is not
presented as our own technology. Our own work on top of it: the diamonds (src/viewer/gems/), the lightings
(src/viewer/hdri/), the scene settings and the admin.

## threepipe

- Package: `threepipe` 0.8.0-r177.1, https://github.com/repalash/threepipe
- Licence: Apache License 2.0 (full text: `node_modules/threepipe/LICENSE`, and https://www.apache.org/licenses/LICENSE-2.0)
- Copyright Palash Bansal and contributors.

## @threepipe/webgi-plugins

- Package: `@threepipe/webgi-plugins` 0.9.0-r177.1, https://github.com/repalash/threepipe
- Licence: Apache License 2.0 (full text: `node_modules/@threepipe/webgi-plugins/LICENSE`)
- NOTICE file of the package, reproduced as the licence asks:

  > Copyright 2023 Palash Bansal <palash@shaders.app>

- The package contains or adapts code from other projects, under their own licences (its
  `THIRD_PARTY_NOTICES.md`): Filament (Apache 2.0, The Android Open Source Project), Cycles (Apache 2.0, Blender
  Foundation), three.js (MIT), Playdead temporal reprojection (MIT), rand-seed (MIT).
- Used here: AdvancedGroundPlugin, BloomPlugin, SSReflectionPlugin, TemporalAAPlugin. Our diamonds do not use
  its diamond plugin: they are drawn by our own code (src/viewer/gems/).

## three.js (as `three-modded`)

- Package: `three-modded` 0.177.10001-rc.1, installed under the name `three` (the build of three.js that threepipe
  needs), https://github.com/repalash/three.js-modded
- Licence: MIT. Copyright © 2010-2025 three.js authors.

## Not used

No compiled code of iJewel3D or of the WebGi viewer is used, and none of their lighting files (HDR / EXR) is served by
the site: our lightings are drawn by our own code (src/viewer/hdri/ijewel.ts, files made by scripts/hdri-library.ts).
