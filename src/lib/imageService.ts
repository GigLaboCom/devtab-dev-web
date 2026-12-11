/**
 * Astro's sharp image service (astro.config.mjs, `image`), with one change:
 * a PNG made into WebP at its own size is encoded losslessly. The
 * documentation's pictures are PNG screenshots of windows and terminals,
 * flat colour and text: lossless WebP keeps every pixel and is a quarter of
 * the PNG, where the lossy encoding of src/lib/images.ts would be larger
 * than the PNG. Resized, the same pictures gain soft edges, and lossy WebP is
 * then the smaller by far, so every other picture keeps it.
 */
import type { LocalImageService } from 'astro';
import sharpService from 'astro/assets/services/sharp';
import sharp from 'sharp';

const service: LocalImageService = {
  ...sharpService,
  async transform(input, transform, config, logger) {
    if (transform.format === 'webp') {
      const source = await sharp(input).metadata();
      const ownSize = !transform.width || (source.width !== undefined && transform.width >= source.width);
      if (source.format === 'png' && ownSize) {
        const settings = config.service.config as { webp?: { effort?: number } };
        const lossless = {
          ...config.service,
          config: { ...settings, webp: { lossless: true, effort: settings.webp?.effort } },
        };
        return sharpService.transform(
          input,
          { ...transform, quality: undefined },
          { ...config, service: lossless },
          logger,
        );
      }
    }
    return sharpService.transform(input, transform, config, logger);
  },
};

export default service;
