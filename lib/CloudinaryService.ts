/**
 * Cloudinary Service
 * Handles uploading files to Cloudinary
 */

export const cloudinaryService = {
    /**
     * Upload a file to Cloudinary
     * @param file The file to upload
     * @returns The secure URL of the uploaded file
     */
    upload: async (file: File): Promise<string> => {
        // Access env vars inside the function to avoid module-time evaluation issues
        // FALLBACK: Hardcoded values provided to ensure it works if env vars fail
        const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dlu8qnl1n';
        const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'health_align_doctors';

        if (!CLOUD_NAME || !UPLOAD_PRESET) {
            console.error('Cloudinary credentials missing. Env content:', {
                hasCloudName: !!CLOUD_NAME,
                hasPreset: !!UPLOAD_PRESET
            });
            throw new Error('Cloudinary configuration is missing. Please set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.');
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', UPLOAD_PRESET);

        try {
            const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || 'Cloudinary upload failed');
            }

            const data = await response.json();
            return data.secure_url; // Return the URL
        } catch (error) {
            console.error('Cloudinary Upload Error:', error);
            throw error;
        }
    }
};
