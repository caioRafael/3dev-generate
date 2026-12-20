declare module "imagetracerjs" {
  interface TraceColor {
    r: number;
    g: number;
    b: number;
    a: number;
  }

  interface ImageTracerApi {
    imagedataToSVG(
      image: { width: number; height: number; data: Uint8ClampedArray },
      options?: {
        numberofcolors?: number;
        pal?: TraceColor[];
        colorquantcycles?: number;
        ltres?: number;
        qtres?: number;
        pathomit?: number;
        strokewidth?: number;
        linefilter?: boolean;
        scale?: number;
        roundcoords?: number;
        viewbox?: boolean;
        desc?: boolean;
        layering?: number;
      },
    ): string;
  }

  const ImageTracer: ImageTracerApi;
  export default ImageTracer;
}
