class FashionComparisonSlider extends HTMLElement {
  connectedCallback() {
    this.input = this.querySelector('input[type="range"]');
    this.beforeLayer = this.querySelector('[data-comparison-before]');
    if (!this.input || !this.beforeLayer) return;

    this.input.addEventListener('input', () => this.update());
    this.update();
  }

  update() {
    const value = this.input.value;
    this.beforeLayer.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
    this.style.setProperty('--slider-position', `${value}%`);
  }
}

customElements.define('fashion-comparison-slider', FashionComparisonSlider);
