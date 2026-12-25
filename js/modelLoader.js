import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class ModelLoader {
  constructor(debugPanel = null) {
    this.loader = new GLTFLoader();
    this.cache = new Map();
    this.debug = debugPanel;
  }

  /**
   * Harici .glb / .gltf modeli yükler ve önbelleğe alır.
   * Örnek: await modelLoader.load('car_main.glb', { scale: 1.2, position: [-10, 0.05, 0] })
   */
  async load(filename, options = {}) {
    const path = `./assets/models/${filename}`;

    if (this.cache.has(path)) {
      const cloned = this.cache.get(path).clone(true);
      return this._applyOptions(cloned, options);
    }

    return new Promise((resolve, reject) => {
      this.loader.load(
        path,
        (gltf) => {
          const model = gltf.scene;
          model.traverse((child) => {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });
          this.cache.set(path, model);
          this.debug?.log(`Model yüklendi: ${filename}`, 'info');
          resolve(this._applyOptions(model.clone(true), options));
        },
        undefined,
        (err) => {
          this.debug?.log(`Model yüklenemedi (${filename}): ${err.message}`, 'error');
          reject(err);
        }
      );
    });
  }

  _applyOptions(object, { scale = 1, position = [0, 0, 0], rotation = [0, 0, 0] }) {
    object.scale.setScalar(scale);
    object.position.set(...position);
    object.rotation.set(...rotation);
    return object;
  }
}