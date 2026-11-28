# Lensfx

Image filters you can compare side by side with a histogram of the result. The picture is drawn in code, so the project needs no image files.

![Lensfx](docs/screenshots/filters.png)

## How it works
`src/filters.js` works on `{ w, h, data }` pixel buffers and never changes its input. It has tone filters (grayscale, sepia, contrast, brightness, threshold), a general convolution with blur, Gaussian, sharpen, emboss and edge kernels, histogram equalization, flips and quarter turns. Edges are handled by clamping to the border pixel.

## Tests
Luma weights, clamping, double invert and double flip, flat images under blur, edge detection on a step, Gaussian weights, histogram totals, equalization range, rotation cycles and input purity.

## Run
```
npm test
npm start   # http://localhost:8817
```
