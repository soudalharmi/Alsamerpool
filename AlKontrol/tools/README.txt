Screens are rendered from the real al-control web components (origin/main) with demo data:
  cd <al-control checkout> && tailwindcss -i src/app/globals.css -o app.css
  NODE_OPTIONS='--require ./tools/stub.cjs' npx tsx tools/screens.tsx <out> app.css ; npx tsx --conditions=react-server tools/docs.mts <out>
  node tools/shotui.js <out> assets ; node tools/shotdoc.js <out> assets
(copy tools/ into the al-control checkout as scripts/_ad first)
