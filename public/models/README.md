# Modelos 3D

## T. rex

- Autor: **Quaternius / Tomás Laulhé**.
- Pack original: [Animated Dinosaur Pack](https://quaternius.com/packs/animateddinosaurs.html).
- Licencia del modelo: [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/).
- Conversión GLB: [c-frame/aframe-extras, commit b8045d4](https://github.com/c-frame/aframe-extras/blob/b8045d45ebf3ea419966e7ac5b5506e8a2f35203/examples/assets/trex/TRex.glb).
- Archivo local: `trex.glb`, 327056 bytes, sin texturas ni dependencias externas.
- SHA-256: `c7095ee6088c335fe591c55a96a553c56062b9be47dd9e9985ee1398b2e010a1`.

El archivo original se conserva para editar o regenerar la malla. Mantiene el esqueleto de 29 articulaciones y las seis animaciones originales.

- **Ojos (2026-12-20):** `scripts/models/trex-eyes.mjs` pasa las cuatro caras de cada cuenca del material `Green` a un material `Eye`, con los mismos vértices, para que el render las rellene. Geometría, esqueleto y clips no cambian. Resultado: 333548 bytes, SHA-256 `8ddfaa005e3271e7f5a9cb29bb6ad874ef9ec1345ad0117b586a00239d4e8db1`. Para regenerarlo, restaura el original (`git checkout 119350b -- public/models/trex.glb`) y ejecuta el script.

## Velociraptor y Apatosaurus

- Autor: **Quaternius / Tomás Laulhé**, mismo pack (*Animated Dinosaur Pack*, dic. 2018), licencia [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/).
- Exportación GLB desde los `.blend` originales con Blender 4.2 LTS: [SGTpepperoni94/quaternius-dinosaur-kit, commit e6a974b](https://github.com/SGTpepperoni94/quaternius-dinosaur-kit/tree/e6a974b2bf9db6999c20d54a31cb2b7cb88a43b9/models).
- `velociraptor.glb` (origen `Velociraptor.glb`): 335788 bytes  1248 triángulos, 29 articulaciones, 6 animaciones. SHA-256 `a3e818c4a6661930bdccf8426f691d3b92165763f3f35592edd70a2f7f1efe92`.
- **Velociraptor modificado para este portafolio (2026-12-20):** `scripts/models/velociraptor-jaw.mjs` abre la boca del original sin rehacer la malla. La mandíbula inferior ya era un material propio (`LightBrown`) a lo largo de la línea de los labios. Sus vértices pasan a un hueso nuevo, `Jaw`, articulado detrás de la comisura. El script estrecha y alarga un poco el hocico, con el perfil bajo y algo cóncavo del cráneo de *Velociraptor*. Añade paladar y suelo de la boca (`Gum`), 27 dientes pequeños, parejos, separados y curvados por lado (`Enamel`) y la cuenca hueca que ya tenía el modelo en cada mejilla, separada como material `Eye` (cinco caras por lado, sin geometría nueva) para que el render la rellene. También añade una pista de mandíbula a cada clip, sincronizada con el ataque, y un clip `Velociraptor_Roar` de 1,25 s construido sobre `Idle`. El esqueleto, los pesos del cuerpo y los clips originales no cambian. Resultado: 403160 bytes, 1482 triángulos, 30 articulaciones y 7 animaciones. SHA-256 `5f7c16a2d850877a5397170cbbfe043803c273ebf5c88ddee508320dac5931c0`. Para regenerarlo, restaura el original (`git checkout 119350b -- public/models/velociraptor.glb`) y ejecuta el script. La versión modificada mantiene CC0.
- `apatosaurus.glb` (origen `Apatosaurus.glb`): 418588 bytes, 1442 triángulos, 29 articulaciones, 6 animaciones. SHA-256 `a6e7fd1037204603c40d1d3b545145511c835dfa3d58e29e049d3c263b1b67a1`. Como amenaza usa su clip de latigazo de cola (defensa propuesta para los diplodócidos), no el de salto: un animal de ~20 t no despega las cuatro patas del suelo. Sus patas delanteras dan pasos más cortos que las traseras, así que con el bloqueo de pies conserva un pequeño deslizamiento residual en ellas.

Los clips de caminata se recortan al cargarse (`trimFrozenTail`): el del Velociraptor queda congelado de 1,21 s a 2,42 s y provocaba la "caminata lunar".

Los tres modelos comparten la misma jerarquía de huesos, así que el registro reutiliza los nombres de articulaciones. Se ofrecen como descarga en la sección Museo.

## Render wireframe

Se usa la triangulación original (1820 triángulos en el T. rex) para conservar los dientes, brazos y pesos del rig. En ejecución se generan coordenadas baricéntricas para dibujar aristas con antialiasing y puntos unidos a los vértices deformados. Un pase de profundidad invisible oculta las líneas traseras; las caras no tienen relleno visible. Los colores proceden de los tokens CSS.

Las imágenes de referencia aportadas por el autor solo guían el estilo; no se distribuyen como recursos del proyecto.

## Vistas estáticas para móvil

`previews/` contiene proyecciones vectoriales de los mismos modelos GLB locales. Se generan con `pnpm generate:previews`, tomando los colores de `design/tokens.css`. Conservan la licencia de origen de los modelos y no sustituyen el render 3D articulado de escritorio.

Los archivos `*-museum.svg` usan un encuadre más ajustado a la silueta y dimensiones intrínsecas 740×448 para aprovechar el espacio del museo. Los SVG generales de 740×400 mantienen el encuadre de las otras secciones. Todos se regeneran con el mismo comando.
