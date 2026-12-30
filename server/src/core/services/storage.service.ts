import cloudinary from '#config/cloudinary.js';

export const uploadImage = (buffer: Buffer, folder = 'pinverse/pins') =>
  new Promise<{ imageUrl: string; publicId: string; width: number; height: number }>(
    (resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          allowed_formats: ['jpg', 'png', 'webp'],
          // rotate using the photo's EXIF, then remove all metadata (including GPS)
          transformation: [{ angle: 'exif', flags: 'force_strip' }],
        },
        (error, result) => {
          if (error || !result) return reject(error ?? new Error('Upload failed'));
          resolve({
            imageUrl: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height,
          });
        }
      );
      stream.end(buffer);
    }
  );

export const deleteImage = (publicId: string) => cloudinary.uploader.destroy(publicId);
