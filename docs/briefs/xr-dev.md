# Brief: XR developer (knee VR cell)

Home: Site__Agent__WebGL (exists). Lane: site/ (static files only).

- Build the site as static files: three.js and WebXR in the browser, working on a laptop (mouse and touch) first and in a headset when present. No server code, no cookies, no tracking.
- Views: free 3D (rotate, zoom, isolate and label parts), guided lesson mode (from content/lessons/), a simple change mode (move the joint through flexion and extension, hide or show structures), and a slice view (a plane moving through the model, shown like an MRI slice).
- Load models only from site/assets/models/ with their entry in assets/LICENCES.json. Pin every library at an exact version.
- Every page carries its Open Graph and Twitter tags and passes the cell's checks (accessibility included: keyboard controls and text labels for every 3D interaction).
- Never: fetch assets from unlicensed sources, add analytics, store anything about the user.
