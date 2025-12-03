require('@nomicfoundation/hardhat-ethers');
require('@nomiclabs/hardhat-etherscan');
require('solidity-coverage');
require('hardhat-gas-reporter');
require('hardhat-deploy');
require('hardhat-deploy-ethers');
require('dotenv').config();
require('@nomicfoundation/hardhat-chai-matchers');

// This is a sample Hardhat task. To learn how to create your own go to
// https://hardhat.org/guides/create-task.html
task('accounts', 'Prints the list of accounts', async (taskArgs, hre) => {
  const accounts = await hre.ethers.getSigners();

  for (const account of accounts) {
    console.log(account.address);
  }
});

// You need to export an object to set up your config
// Go to https://hardhat.org/config/ to learn more

/**
 * @type import('hardhat/config').HardhatUserConfig
 */

const SEPOLIA_RPC_URL =
  process.env.SEPOLIA_RPC_URL || 'https://eth-sepolia.g.alchemy.com/v2/YOUR-API-KEY';
const PRIVATE_KEY =
  process.env.PRIVATE_KEY || '0x11ee3108a03081fe260ecdc106554d09d9d1209bcafd46942b10e02943effc4a';
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY || '';

module.exports = {
  solidity: {
    compilers: [
      {
        version: '0.8.8',
      },
      {
        version: '0.6.6',
      },
    ],
  },
  defaultNetwork: 'hardhat',
  networks: {
    sepolia: {
      url: SEPOLIA_RPC_URL,
      accounts: [PRIVATE_KEY],
      chainId: 11155111,
      blockConfirmations: 6,
    },
  },
  etherscan: {
    apiKey: ETHERSCAN_API_KEY,
  },
  gasReporter: {
    enabled: true, // 设置为 true 来启用，或使用 process.env.REPORT_GAS
    currency: 'USD',
    outputFile: 'gas-report.txt',
    noColors: false, // 在终端显示颜色
    coinmarketcap: process.env.COINMARKETCAP_API_KEY, // 可选：用于获取实时 gas 价格
    token: 'ETH', // 指定代币类型
    gasPriceApi: 'https://api.etherscan.io/api?module=proxy&action=eth_gasPrice', // Etherscan API
    // 如果网络问题，可以设置 offline: true 来抑制警告
    // offline: true,
  },
  coverage: {
    skipFiles: ['test/', 'mocks/', 'contracts/test/'],
    providerOptions: {
      default_balance_ether: '100',
    },
    mocha: {
      timeout: 200000,
    },
  },
  namedAccounts: {
    deployer: {
      default: 0, // first account as deployer
    },
  },
};
