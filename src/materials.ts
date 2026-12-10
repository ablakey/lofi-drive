import * as THREE from "three";

export const flat = (color: THREE.Color | string | number) =>
  new THREE.MeshPhongMaterial({
    color,
    flatShading: true,
    shininess: 0,
    specular: 0,
  });
