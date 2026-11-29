This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

### Neon en producción

La rama Git `produccion` está vinculada mediante `.neon` al proyecto
`orange-dust-79529996`, rama Neon `production`. `neon.ts` declara la configuración
de infraestructura; `neon deploy` la aplica y descarga las variables en `.env`
(o `.env.local` si no existe `.env`). Los archivos de entorno están ignorados por Git.

Los handlers de Next.js usan `pg` desde `src/libs/db.js`, con `DATABASE_URL`
pooled, TLS verificado y un pool reutilizable. `DATABASE_URL_UNPOOLED` se reserva
para administración. `SESSION_PASSWORD` debe conservarse como secreto de al menos
32 caracteres para las sesiones existentes de iron-session.

La base vinculada ya contiene el esquema. `scripts/initialize-caja.sql` inicializa
una caja en cero únicamente si la tabla está vacía; se ejecutó durante la integración.

Para verificar la integración:

```bash
npm run build
npm run start -- --port 3100
# En otra terminal:
node scripts/smoke-neon.mjs
```

La prueba comprueba páginas, registro, sesión, productos, venta, totales de caja y
rollback por stock insuficiente contra la base real. Crea datos temporales y los
elimina al terminar, revirtiendo su importe en caja. Ejecutarla sin ventas
concurrentes para comparar los totales. Se puede cambiar el servidor mediante
`SMOKE_BASE_URL`.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
