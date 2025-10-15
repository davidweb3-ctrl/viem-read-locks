// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {Script, console} from "forge-std/Script.sol";
import {esRNT} from "../contracts/esRNT.sol";

contract AddTestDataScript is Script {
    function setUp() public {}

    function run() public {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        // 使用部署的合约地址
        esRNT esRNTContract = esRNT(0x68B1D87F95878fE05B998F19b66F4baba5De1aed);
        
        // 添加测试数据
        esRNTContract.addLock(0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266, block.timestamp, 1000 * 10**18);
        esRNTContract.addLock(0x70997970C51812dc3A010C7d01b50e0d17dc79C8, block.timestamp + 86400, 2000 * 10**18);
        esRNTContract.addLock(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, block.timestamp + 172800, 3000 * 10**18);
        
        console.log("Added 3 test locks to the contract");

        vm.stopBroadcast();
    }
}
