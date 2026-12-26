/** Long side in pixels: an A4 page or an NID card photographed at this size is still readable. */
const MAX_SIDE = 2000;
const JPEG_QUALITY = 0.82;

/**
 * Makes a photo smaller before upload. Returns the file as it is when it is not an image,
 * cannot be read as one, or would not get smaller.
 */
export async function shrinkImage(file: File): Promise<File> {
    if (!file.type.startsWith('image/')) {
        return file;
    }

    try {
        const image = await createImageBitmap(file, { imageOrientation: 'from-image' });
        const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));

        const context = canvas.getContext('2d')!;
        context.fillStyle = '#fff'; // JPEG has no transparency; it would turn black
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        image.close();

        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY));
        if (!blob || blob.size >= file.size) {
            return file;
        }

        return new File([blob], file.name.replace(/\.[^.]*$/, '') + '.jpg', { type: 'image/jpeg' });
    } catch {
        return file;
    }
}
