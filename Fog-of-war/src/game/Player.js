export class Player {
  constructor(r, c) {
    this.r = r;
    this.c = c;
    this.speed = 1;
    this._boostTimer = null;
  }
  moveTo(r, c) {
    this.r = r;
    this.c = c;
    return true;
  }
  speedBoost(ms) {
    this.speed = 2;
    if (this._boostTimer) clearTimeout(this._boostTimer);
    this._boostTimer = setTimeout(() => {
      this.speed = 1;
      this._boostTimer = null;
    }, ms);
  }
}
