# Zentrum Stuttgart — Porsche 3D Motion Showroom

Showroom interactivo de Porsche construido con **React 19, Vite, Tailwind CSS v4, Motion, React Three Fiber, Drei, Postprocessing y Lenis**, siguiendo el sistema de diseño definido en [`DESIGN.md`](./DESIGN.md).

## Características

- **Estudio 3D WebGL sincronizado al scroll (`320vh`):** Porsche 911 real (`.glb` comprimido con Draco) que gira 360° al desplazarse, con arrastre interactivo, auto-giro y modo *Vista limpia*.
- **Iluminación automotriz de estudio:** Softboxes dinámicas en movimiento, 3 ambientes en vivo (*Estudio Stuttgart*, *Atardecer alpino*, *Noche circuito*), suelo espejo reflectante (`MeshReflectorMaterial`), `ToneMapping` ACES Filmic y `Bloom` selectivo.
- **Pintura PBR con transición líquida:** Cambio suave en tiempo real entre *Crayón*, *Negro Jet*, *Rojo Guardia* y *Azul Shark*, más acabado oscuro *Weissach* para cromados y llantas.
- **Coreografía de cámara:** 3 actos al scroll y 5 encuadres directos (*Scroll 360°*, *Frontal*, *Perfil*, *Zaga*, *Detalle llanta*).
- **Animaciones físicas y componentes React Bits:** `SplitText`, `MagneticButton`, `SpotlightCard`, `CountUpValue`, filtros `layoutId` y scroll suave con `Lenis`.

## Ejecutar en local

```bash
npm install
npm run dev
```

Compilar para producción:

```bash
npm run build
```

## Créditos

- Modelo 3D Porsche 911 (992) GT3 RS optimizado con Draco: [Black Snow en Sketchfab](https://sketchfab.com/3d-models/porsche-gt3-rs-e738eae819c34d19a31dd066c45e0f3d) (CC-BY-4.0).

