/**
 * Ethereum Providers Configuration
 * Manages provider setup for blockchain interaction
 */

const { ethers } = require('ethers');
require('dotenv').config();

class ProviderManager {
    
    static getProviders() {
        return {
            // Infura (requires API key)
            infura: `https://mainnet.infura.io/v3/${process.env.INFURA_KEY || 'YOUR_KEY'}`,
            
            // Alchemy (requires API key)
            alchemy: `https://eth-mainnet.alchemyapi.io/v2/${process.env.ALCHEMY_KEY || 'YOUR_KEY'}`,
            
            // QuickNode (requires API key)
            quicknode: `https://${process.env.QUICKNODE_KEY || 'YOUR_KEY'}.quiknode.pro/`,
            
            // Etherscan (public but limited)
            etherscan: `https://api.etherscan.io/api`,
            
            // Local node
            local: 'http://localhost:8545'
        };
    }
    
    static getPrimaryProvider() {
        const providers = this.getProviders();
        
        // Try providers in order of preference
        if (process.env.ETHEREUM_PROVIDER_URL) {
            return process.env.ETHEREUM_PROVIDER_URL;
        }
        
        if (process.env.INFURA_KEY) {
            return providers.infura;
        }
        
        if (process.env.ALCHEMY_KEY) {
            return providers.alchemy;
        }
        
        // Default to public Infura
        return 'https://cloudflare-eth.com';
    }
    
    static createProvider(providerUrl = null) {
        const url = providerUrl || this.getPrimaryProvider();
        return new ethers.JsonRpcProvider(url);
    }
    
    static createMultiProvider(providerUrls = []) {
        const urls = providerUrls.length > 0 ? 
                    providerUrls : 
                    [this.getPrimaryProvider()];
        
        const providers = urls.map(url => new ethers.JsonRpcProvider(url));
        
        // Return first provider (could implement failover logic)
        return providers[0];
    }
}

module.exports = ProviderManager;
