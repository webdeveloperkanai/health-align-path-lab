import { uploadFile } from './haClient';

/** Photos and documents are stored by the central API. */
export const cloudinaryService = { upload: (file: File): Promise<string> => uploadFile(file) };
