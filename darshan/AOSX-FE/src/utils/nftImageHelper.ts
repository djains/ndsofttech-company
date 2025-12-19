/**
 * Get NFT image URL from template_id
 * This function fetches the template data from AtomicAssets API
 * and constructs the IPFS image URL
 */
export const getNFTImageFromTemplate = async (templateId: string): Promise<string> => {
  try {
    const response = await fetch(
      `https://test.wax.api.atomicassets.io/atomicassets/v1/templates/agesofswords/${templateId}`
    );
    const data = await response.json();
    
    if (data.success && data.data) {
      const img = data.data.immutable_data?.img;
      if (img) {
        return `https://ipfs.neftyblocks.io/ipfs/${img}`;
      }
    }
    
    // Fallback placeholder if image not found
    return 'https://via.placeholder.com/150?text=NFT';
  } catch (error) {
    console.error('Error fetching NFT image:', error);
    return 'https://via.placeholder.com/150?text=NFT';
  }
};

/**
 * Get NFT image URL synchronously using template_id
 * This constructs a direct IPFS URL without API call
 * Note: This assumes the template_id maps to a known IPFS hash pattern
 */
export const getNFTImageURL = (templateId: string | null, imgHash?: string): string => {
  if (imgHash) {
    return `https://ipfs.neftyblocks.io/ipfs/${imgHash}`;
  }
  
  // Fallback placeholder
  return 'https://via.placeholder.com/150?text=NFT';
};

/**
 * Cache for template images to avoid repeated API calls
 */
const imageCache: { [key: string]: string } = {};

export const getCachedNFTImage = async (templateId: string): Promise<string> => {
  if (imageCache[templateId]) {
    return imageCache[templateId];
  }
  
  const imageUrl = await getNFTImageFromTemplate(templateId);
  imageCache[templateId] = imageUrl;
  return imageUrl;
};
