# Velociraptor · boca, dientes y rugido

[Movimiento](movimiento.mp4) · [Comparación con el original](comparacion.mp4) · [Procedencia](../../../public/models/README.md)

![Rugido del Velociraptor con el render wireframe del portafolio](rugido.png)

Parte del modelo CC0 de Quaternius de la rama `feat/next-portfolio`. Solo cambia la cabeza; el cuerpo, el esqueleto y las animaciones originales se mantienen.

- **Hocico:** más largo, estrecho y bajo, con el perfil superior ligeramente cóncavo del cráneo de *Velociraptor*.
- **Boca:** la mandíbula inferior se separa por la línea de los labios que ya marcaba el material `LightBrown` y gira sobre el hueso `Jaw`, detrás de la comisura. El paladar y el suelo de la boca cierran el interior.
- **Dientes:** 14 superiores y 13 inferiores por lado, pequeños, de tamaño parecido, separados y curvados hacia atrás. Los superiores cubren por fuera a los inferiores, como en los terópodos.
- **Ojos:** no se añade globo ocular. La cuenca hueca que ya tenía el modelo se rellena en el color de la especie, bastante más brillante que las aristas, igual que en el T. rex: una mirada poseída que se enciende más al alertarse. No lleva cejas ni protuberancias.
- **Movimiento:** la mordida abre la boca al recoger la cabeza y la cierra de golpe al contacto. El rugido de 1,25 s toma aire, sube el hocico unos 20° y abre la boca con un temblor. Los pies siguen apoyados. En reposo, marcha, carrera, salto y muerte la mandíbula acompaña la respiración.

Regenerar:

```bash
git checkout 119350b -- public/models/velociraptor.glb
node scripts/models/velociraptor-jaw.mjs
pnpm generate:previews
pnpm test
```
