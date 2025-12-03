// SPDX-License-Identifier: MIT
pragma solidity ^0.8.8;

import '@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol';
import './PriceConverter.sol';

/**
 * @title FundMe
 * @author @yukikamata
 * @notice This contract is a simple fundme contract
 * @dev This contract is a simple fundme contract
 */

contract FundMe {
  using PriceConverter for uint256;
  error FundMe_NotOwner();
  mapping(address => uint256) private s_addressToAmountFunded;
  address[] private i_funders;

  // Could we make this constant?  /* hint: no! We should make it immutable! */
  address private immutable i_owner;
  uint256 public constant MINIMUM_USD = 50 * 10 ** 18;
  AggregatorV3Interface private s_priceFeed;

  modifier onlyOwner() {
    // require(msg.sender == owner);
    if (msg.sender != i_owner) revert FundMe_NotOwner();
    _;
  }

  constructor(address priceFeed) {
    i_owner = msg.sender;
    s_priceFeed = AggregatorV3Interface(priceFeed);
  }

  fallback() external payable {
    fund();
  }

  receive() external payable {
    fund();
  }

  /**
   * @notice Funds the contract
   * @dev Funds the contract
   */

  function fund() public payable {
    require(msg.value.getConversionRate(s_priceFeed) >= MINIMUM_USD, 'You need to spend more ETH!');
    // require(PriceConverter.getConversionRate(msg.value) >= MINIMUM_USD, "You need to spend more ETH!");
    s_addressToAmountFunded[msg.sender] += msg.value;
    i_funders.push(msg.sender);
  }

  /**
   * @notice Gets the version of the price feed
   * @dev Gets the version of the price feed
   */
  function getVersion() public view returns (uint256) {
    // ETH/USD price feed address of Sepolia Network.
    AggregatorV3Interface priceFeed = AggregatorV3Interface(0x694AA1769357215DE4FAC081bf1f309aDC325306);
    return priceFeed.version();
  }

  /**
   * @notice Withdraws the funds from the contract
   * @dev Withdraws the funds from the contract
   */
  function withdraw() public onlyOwner {
    for (uint256 funderIndex = 0; funderIndex < i_funders.length; funderIndex++) {
      address funder = i_funders[funderIndex];
      s_addressToAmountFunded[funder] = 0;
    }
    i_funders = new address[](0);
    // // transfer
    // payable(msg.sender).transfer(address(this).balance);
    // // send
    // bool sendSuccess = payable(msg.sender).send(address(this).balance);
    // require(sendSuccess, "Send failed");
    // call
    (bool callSuccess, ) = payable(msg.sender).call{value: address(this).balance}('');
    require(callSuccess, 'Call failed');
  }

  function cheaperWithdraw() public onlyOwner {
    address[] memory funders = i_funders;
    for (uint256 funderIndex = 0; funderIndex < funders.length; funderIndex++) {
      address funder = funders[funderIndex];
      s_addressToAmountFunded[funder] = 0;
    }
    i_funders = new address[](0);

    //call
    (bool callSuccess, ) = payable(msg.sender).call{value: address(this).balance}('');
    require(callSuccess, 'Call failed');
  }

  function getAddressToAmountFunded(address fundingAddress) public view returns (uint256) {
    return s_addressToAmountFunded[fundingAddress];
  }

  function getFunder(uint256 index) public view returns (address) {
    return i_funders[index];
  }

  function getOwner() public view returns (address) {
    return i_owner;
  }

  function getPriceFeed() public view returns (AggregatorV3Interface) {
    return s_priceFeed;
  }
  // Explainer from: https://solidity-by-example.org/fallback/
  // Ether is sent to contract
  //      is msg.data empty?
  //          /   \
  //         yes  no
  //         /     \
  //    receive()?  fallback()
  //     /   \
  //   yes   no
  //  /        \
  //receive()  fallback()
}

// Concepts we didn't cover yet (will cover in later sections)
// 1. Enum
// 2. Events
// 3. Try / Catch
// 4. Function Selector
// 5. abi.encode / decode
// 6. Hash with keccak256
// 7. Yul / Assembly
