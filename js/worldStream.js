export class WorldStreamer {
  constructor() {
    this.entries = [];
    this.activeCount = 0;
    this.activeInterior = 'Kapalı';
    this._tick = 0;
  }

  /**
   * Mesafeye göre detay/iç mekan açıp kapatan akış kaydı.
   */
  register({ name, center, radius, object, farProxy = null, isInterior = false }) {
    this.entries.push({
      name,
      center,
      radiusSq: radius * radius,
      object,
      farProxy,
      isInterior
    });
  }

  forceUpdate(cameraPosition) {
    this._evaluate(cameraPosition);
  }

  update(cameraPosition) {
    // Her 4 karede bir mesafe kontrolü (CPU yükünü minimumda tutar)
    this._tick++;
    if (this._tick % 4 !== 0) return;
    this._evaluate(cameraPosition);
  }

  _evaluate(pos) {
    let active = 0;
    let interiorName = 'Kapalı';

    for (let i = 0; i < this.entries.length; i++) {
      const e = this.entries[i];
      const dx = pos.x - e.center.x;
      const dz = pos.z - e.center.z;
      const distSq = dx * dx + dz * dz;
      const isNear = distSq <= e.radiusSq;

      if (e.object.visible !== isNear) {
        e.object.visible = isNear;
      }
      if (e.farProxy && e.farProxy.visible === isNear) {
        e.farProxy.visible = !isNear;
      }

      if (isNear) {
        active++;
        if (e.isInterior) interiorName = e.name;
      }
    }

    this.activeCount = active;
    this.activeInterior = interiorName;
  }

  getSummary() {
    return `${this.activeCount}/${this.entries.length} | İç: ${this.activeInterior}`;
  }
}