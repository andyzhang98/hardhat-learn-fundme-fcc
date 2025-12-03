const { ethers, getNamedAccounts } = require('hardhat');

async function main() {
  const { deployer } = await getNamedAccounts();
  const fundMe = await ethers.getContract('FundMe', deployer);
  console.log(`got fundMe address at : ${fundMe.target}`);
  console.log('Withdrawing from contract...');

  const txRes = await fundMe.withdraw();
  await txRes.wait(1);
  console.log('Got it back!');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
