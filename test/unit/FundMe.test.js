const { deployments, ethers, getNamedAccounts, network } = require('hardhat');
const { assert, expect } = require('chai');
const { developmentChains } = require('../../helper-hardhat-config');
//test in the network of the localhost and hardhat
!developmentChains.includes(network.name)
  ? describe.skip
  : describe('FundMe', () => {
      let fundMe;
      let deployer;
      let mockV3Aggregator;
      const sendValue = ethers.parseEther('1');
      beforeEach(async () => {
        // 使用 hardhat-deploy 的 fixtures
        //部署所有带all带tags合约部署脚本
        await deployments.fixture(['all']);
        deployer = (await getNamedAccounts()).deployer;
        fundMe = await ethers.getContract('FundMe', deployer);
        mockV3Aggregator = await ethers.getContract('MockV3Aggregator', deployer);
      });
      describe('constructor', () => {
        it('sets the aggregator addresses correctly', async () => {
          const response = await fundMe.getPriceFeed();
          const mockAddress = await mockV3Aggregator.getAddress();
          assert.equal(response, mockAddress);
        });
      });
      describe('fund', () => {
        it("Fails if you don't send enough ETH", async () => {
          await expect(fundMe.fund()).to.be.revertedWith('You need to spend more ETH!');
        });
        it('Updates the amount funded data structure', async () => {
          await fundMe.fund({ value: sendValue });
          const response = await fundMe.getAddressToAmountFunded(deployer);
          expect(response).to.equal(sendValue);
        });
        it('get funder', async () => {
          await fundMe.fund({ value: sendValue });
          const funder = await fundMe.getFunder(0);
          assert.equal(funder, deployer);
        });
      });

      describe('withdraw', () => {
        beforeEach(async () => {
          await fundMe.fund({ value: sendValue });
        });
        it('test withdraw', async () => {
          const startBalance = await ethers.provider.getBalance(deployer);
          const startFundMeBalance = await ethers.provider.getBalance(fundMe.target);

          const txRes = await fundMe.withdraw();
          const txRec = await txRes.wait();

          const { gasUsed, gasPrice } = txRec;
          const gasCost = gasUsed * gasPrice;
          const endBalance = await ethers.provider.getBalance(deployer);
          const endFundMeBalance = await ethers.provider.getBalance(fundMe.target);
          assert.equal(endFundMeBalance, 0);
          assert.equal(endBalance + gasCost, startBalance + startFundMeBalance);
        });
        it('is allows us to withdraw with multiple funders', async () => {
          const accounts = await ethers.getSigners();
          for (let i = 1; i < 6; i++) {
            await fundMe.connect(accounts[i]).fund({ value: sendValue });
          }
          const startBalance = await ethers.provider.getBalance(deployer);
          console.log(startBalance);
          const startFundMeBalance = await ethers.provider.getBalance(fundMe.target);
          const txRes = await fundMe.withdraw();
          const txRec = await txRes.wait();
          const { gasUsed, gasPrice } = txRec;
          const gasCost = gasUsed * gasPrice;
          const endBalance = await ethers.provider.getBalance(deployer);
          console.log(endBalance);
          const endFundMeBalance = await ethers.provider.getBalance(fundMe.target);
          assert.equal(endFundMeBalance, 0);
          assert.equal(endBalance + gasCost, startBalance + startFundMeBalance);

          await expect(fundMe.getFunder(0)).to.be.reverted;
          for (let i = 1; i < 6; i++) {
            assert.equal(await fundMe.getAddressToAmountFunded(accounts[i].address), 0);
          }
        });
        it('only owner can withdraw', async () => {
          const accounts = await ethers.getSigners();
          const user = accounts[1];
          await expect(fundMe.connect(user).withdraw()).to.be.revertedWithCustomError(
            fundMe,
            'FundMe_NotOwner',
          );
        });
      });
    });
