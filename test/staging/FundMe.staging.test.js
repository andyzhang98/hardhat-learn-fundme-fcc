const { network, ethers, getNamedAccounts } = require('hardhat');

const { developmentChains } = require('../../helper-hardhat-config');
const { assert } = require('chai');

//only test in the real network
developmentChains.includes(network.name)
  ? describe.skip
  : describe('FundMe Staging Test', () => {
      let deployer;
      let fundMe;
      const sendValue = ethers.parseEther('1');
      beforeEach(async () => {
        deployer = (await getNamedAccounts()).deployer;
        fundMe = await ethers.getContract('FundMe', deployer);
      });
      it('allows people to fund withdraw', async () => {
        const fundTx = await fundMe.fund({ value: sendValue });
        await fundTx.wait(1);
        const withdrawTx = await fundMe.withdraw();
        await withdrawTx.wait(1);

        const endFundMeBalance = await ethers.provider.getBalance(fundMe.target);
        console.log(endFundMeBalance + ' should be 0');
        assert.equal(endFundMeBalance, 0);
      });
    });
