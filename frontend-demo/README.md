# Apparel Dotz React Demo

This folder is the static-data-first Vite React demo ready for Vercel. It does not require the .NET backend to run.

## Run

```powershell
cd frontend-demo
npm install
npm run dev
```

## Build

```powershell
npm run build
npm run preview
```

`vercel.json` provides SPA rewrites so direct links such as `/products/1` and `/admin/products` work on Vercel.

## Demo admin

```text
Email: admin@appareldotz.demo
Password: Demo123!
```

All demo writes are persisted in the browser using the versioned `apparel-dotz-demo-v2` localStorage key. Use the browser's local storage controls to reset the demo data.

The typed repository in `src/data/repository.ts` is the seam for connecting the UI to the .NET API later.
