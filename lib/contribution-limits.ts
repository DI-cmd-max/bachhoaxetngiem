// Leave room for multipart fields below the Vercel Function request limit.
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const MAX_FORM_BYTES = MAX_IMAGE_BYTES + 100_000;
export const MAX_IMAGE_LABEL = '4 MB';
