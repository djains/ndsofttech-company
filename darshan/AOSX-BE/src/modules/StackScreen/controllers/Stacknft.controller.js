import StackNft from '../models/StackNft.model.js';
import axios from 'axios';

const convertIpfsToUrl = (hash) => {
  if (!hash || hash.trim() === '') return '';
  if (hash.startsWith('http://') || hash.startsWith('https://')) return hash;
  if (hash.startsWith('ipfs://')) {
    return `https://ipfs.neftyblocks.io/ipfs/${hash.replace('ipfs://', '')}`;
  }
  if (hash.match(/^[a-zA-Z0-9]{46,59}$/)) {
    return `https://ipfs.neftyblocks.io/ipfs/${hash}`;
  }
  return '';
};

export const getStackNfts = async (req, res) => {
  try {
    const walletId = process.env.WALLETID || 'adityaaditya';
    const collectionName = process.env.COLLECTION_NAME || 'agesofswords';
    
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 3;
    const skip = (page - 1) * limit;

    // Check if NFTs exist in MongoDB
    let totalCount = await StackNft.countDocuments({ walletId });

    if (totalCount === 0) {
      // Fetch from AtomicAssets API
      const atomicApiUrl = process.env.ATOMIC_API_BASE_URLS || 
        `https://test.wax.api.atomicassets.io/atomicassets/v1/assets?collection_name=${collectionName}&owner=${walletId}&limit=1000&page=1`;

      const response = await axios.get(atomicApiUrl);
      const result = response.data;

      if (!result.success || !Array.isArray(result.data)) {
        return res.json({
          success: true,
          currentPage: page,
          totalPages: 0,
          totalItems: 0,
          data: []
        });
      }

      // Map and filter NFTs
      const mappedNfts = result.data
        .map((nft) => {
          const img = nft.template?.immutable_data?.img || nft.data?.img || '';
          const name = nft.template?.immutable_data?.name || nft.data?.name || nft.name || 'Unknown NFT';
          const imageUrl = convertIpfsToUrl(img);

          return {
            asset_id: nft.asset_id,
            name,
            imageUrl,
            walletId,
            collectionName,
            status: 'unstake'
          };
        })
        .filter((nft) => nft.imageUrl && nft.imageUrl !== '');

      // Save to MongoDB (prevent duplicates)
      if (mappedNfts.length > 0) {
        await StackNft.insertMany(mappedNfts, { ordered: false })
          .catch((err) => {
            // Ignore duplicate key errors
            if (err.code !== 11000) throw err;
          });
      }

      totalCount = mappedNfts.length;
    }

    // Fetch paginated NFTs
    const nfts = await StackNft.find({ walletId })
      .skip(skip)
      .limit(limit)
      .lean();

    const totalPages = Math.ceil(totalCount / limit);

    // Return paginated response
    const cleanData = nfts.map(({ asset_id, name, imageUrl, status }) => ({
      asset_id,
      name,
      imageUrl,
      status: status || 'unstake'
    }));

    res.json({
      success: true,
      currentPage: page,
      totalPages,
      totalItems: totalCount,
      data: cleanData
    });
  } catch (error) {
    console.error('Error fetching stack NFTs:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

export const stakeNft = async (req, res) => {
  try {
    const { asset_id } = req.params;

    const nft = await StackNft.findOne({ asset_id });

    if (!nft) {
      return res.status(404).json({
        success: false,
        message: 'NFT not found'
      });
    }

    nft.status = 'staked';
    await nft.save();

    res.json({
      success: true,
      message: 'NFT staked successfully',
      data: {
        asset_id: nft.asset_id,
        name: nft.name,
        imageUrl: nft.imageUrl,
        status: nft.status
      }
    });
  } catch (error) {
    console.error('Error staking NFT:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

export const getStakedNfts = async (req, res) => {
  try {
    const walletId = process.env.WALLETID || 'adityaaditya';

    const stakedNfts = await StackNft.find({ 
      walletId, 
      status: 'staked' 
    }).lean();

    const cleanData = stakedNfts.map(({ asset_id, name, imageUrl, status }) => ({
      asset_id,
      name,
      imageUrl,
      status
    }));

    res.json({
      success: true,
      data: cleanData
    });
  } catch (error) {
    console.error('Error fetching staked NFTs:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
