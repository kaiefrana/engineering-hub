# Phase 5
`npm i @google/model-viewer`
Supabase bucket: add `model/gltf-binary` to the allowed MIME types (Storage > media > Edit bucket).
## New
- **3D models:** upload a .glb as media (type "3d model"). Visitors can orbit and zoom it on the project page. Export from Fusion 360 / SolidWorks / Blender as GLB. Keep it under 50 MB. The viewer fetches its default lighting from Google's CDN at runtime.
- **Storage cleanup:** replacing or removing media, or deleting a project, deletes the uploaded files, unless another project still uses the same file. Best-effort: a failure is logged and never blocks the action. Only files in your own bucket are touched.
- **README import:** "Import as project" now copies the repo README into the write-up. Relative images/links are rewritten to absolute GitHub URLs. Raw HTML in READMEs (for example `<img>` tags) is not rendered.
- **Markdown preview** button in the project form.
## Still not included
Content-Security-Policy header, login rate limiting, scheduled cleanup of files uploaded but never saved to a project.
