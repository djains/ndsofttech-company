import axios from 'axios';

// Category mapping based on schema names
const CATEGORY_MAP = {
  avatar: 'avatar',
  sword: 'weapon',
  bow: 'weapon',
  staff: 'weapon',
  armor: 'armor',
  helmet: 'helmet',
  shield: 'shield',
  boots: 'boots'
};

// Fetch NFTs from AtomicAssets API
export const fetchUserNFTs = async (wallet, collectionName = 'agesofswords') => {
  try {
    const response = await axios.get(
      `https://test.wax.api.atomicassets.io/atomicassets/v1/assets`,
      {
        params: {
          collection_name: collectionName,
          owner: wallet,
          limit: 1000,
          page: 1
        }
      }
    );

    if (!response.data || !response.data.data) {
      return [];
    }

    // Map NFTs to include image URLs and categories
    const nfts = response.data.data.map(asset => {
      const imageUrl = getImageUrl(asset);
      const schemaName = asset.schema?.schema_name || 'unknown';
      const category = CATEGORY_MAP[schemaName] || 'other';
      
      return {
        assetId: asset.asset_id,
        templateId: asset.template?.template_id,
        name: asset.name || asset.data?.name,
        img: imageUrl,
        category: category,
        schema: schemaName,
        data: asset.data,
        rarity: asset.data?.rarity || asset.template?.immutable_data?.rarity,
        tier: asset.data?.tier || asset.template?.immutable_data?.tier,
        level: asset.data?.level || asset.template?.immutable_data?.level || '0',
        power: asset.data?.power || asset.template?.immutable_data?.power || '0',
        ap: asset.data?.ap || asset.template?.immutable_data?.ap || '0',
        dp: asset.data?.dp || asset.template?.immutable_data?.dp || '0',
        xp: asset.data?.xp || asset.template?.immutable_data?.xp || '0',
        about: asset.data?.about || asset.template?.immutable_data?.about,
        type: asset.data?.type || asset.template?.immutable_data?.type,
        attack: asset.data?.attack,
        defense: asset.data?.defense,
        health: asset.data?.health,
        stamina: asset.data?.stamina
      };
    });

    return nfts;
  } catch (error) {
    console.error('Error fetching NFTs:', error.message);
    return [];
  }
};

// Fetch NFTs categorized by type
export const fetchUserNFTsByCategory = async (wallet, collectionName = 'agesofswords') => {
  try {
    const nfts = await fetchUserNFTs(wallet, collectionName);
    
    // Group by category
    const categorized = {
      avatar: nfts.filter(nft => nft.category === 'avatar'),
      weapon: nfts.filter(nft => nft.category === 'weapon'),
      armor: nfts.filter(nft => nft.category === 'armor'),
      helmet: nfts.filter(nft => nft.category === 'helmet'),
      shield: nfts.filter(nft => nft.category === 'shield'),
      boots: nfts.filter(nft => nft.category === 'boots'),
      other: nfts.filter(nft => nft.category === 'other')
    };

    return categorized;
  } catch (error) {
    console.error('Error fetching categorized NFTs:', error.message);
    return {
      avatar: [],
      weapon: [],
      armor: [],
      helmet: [],
      shield: [],
      boots: [],
      other: []
    };
  }
};

// Extract image URL from NFT asset
export const getImageUrl = (asset) => {
  // Check for image in data
  if (asset.data?.img) {
    const cid = asset.data.img;
    // If it's an IPFS CID, convert to IPFS URL
    if (cid.startsWith('Qm') || cid.startsWith('baf')) {
      return `https://ipfs.neftyblocks.io/ipfs/${cid}`;
    }
    // If it already starts with ipfs://, extract the CID
    if (cid.startsWith('ipfs://')) {
      return `https://ipfs.neftyblocks.io/ipfs/${cid.slice(7)}`;
    }
    return cid;
  }

  // Check for image in template data
  if (asset.template?.immutable_data?.img) {
    const cid = asset.template.immutable_data.img;
    if (cid.startsWith('Qm') || cid.startsWith('baf')) {
      return `https://ipfs.neftyblocks.io/ipfs/${cid}`;
    }
    if (cid.startsWith('ipfs://')) {
      return `https://ipfs.neftyblocks.io/ipfs/${cid.slice(7)}`;
    }
    return cid;
  }

  return null;
};

// Get specific NFT by asset ID
export const getNFTByAssetId = async (assetId) => {
  try {
    const response = await axios.get(
      `https://test.wax.api.atomicassets.io/atomicassets/v1/assets/${assetId}`
    );

    if (!response.data || !response.data.data) {
      return null;
    }

    const asset = response.data.data;
    return {
      assetId: asset.asset_id,
      templateId: asset.template?.template_id,
      name: asset.name || asset.data?.name,
      img: getImageUrl(asset),
      data: asset.data,
      rarity: asset.data?.rarity,
      attack: asset.data?.attack,
      defense: asset.data?.defense,
      health: asset.data?.health,
      stamina: asset.data?.stamina
    };
  } catch (error) {
    console.error('Error fetching NFT:', error.message);
    return null;
  }
};

// Fetch all available NFTs from collection for reward pool
export const fetchRewardPool = async (collectionName = 'agesofswords') => {
  try {
    const response = await axios.get(
      `https://test.wax.api.atomicassets.io/atomicassets/v1/templates`,
      {
        params: {
          collection_name: collectionName,
          limit: 1000,
          page: 1
        }
      }
    );

    if (!response.data || !response.data.data) {
      return [];
    }

    // Map templates to reward format
    const rewards = response.data.data.map(template => {
      const schemaName = template.schema?.schema_name || 'unknown';
      const category = CATEGORY_MAP[schemaName] || 'other';
      const imgHash = template.immutable_data?.img;
      
      let imageUrl = '';
      if (imgHash) {
        if (imgHash.startsWith('Qm') || imgHash.startsWith('baf')) {
          imageUrl = `https://ipfs.neftyblocks.io/ipfs/${imgHash}`;
        } else if (imgHash.startsWith('ipfs://')) {
          imageUrl = `https://ipfs.neftyblocks.io/ipfs/${imgHash.slice(7)}`;
        } else {
          imageUrl = imgHash;
        }
      }
      
      return {
        templateId: template.template_id,
        name: template.immutable_data?.name || 'Unknown Item',
        img: imageUrl,
        category: category,
        schema: schemaName,
        rarity: template.immutable_data?.rarity,
        tier: template.immutable_data?.tier,
        ap: template.immutable_data?.ap || '0',
        dp: template.immutable_data?.dp || '0',
        xp: template.immutable_data?.xp || '0',
        about: template.immutable_data?.about
      };
    });

    return rewards;
  } catch (error) {
    console.error('Error fetching reward pool:', error.message);
    return [];
  }
};
