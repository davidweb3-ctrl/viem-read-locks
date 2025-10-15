// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {Script, console} from "forge-std/Script.sol";
import {esRNT} from "../contracts/esRNT.sol";

contract DeployScript is Script {
    function setUp() public {}

    function run() public {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        esRNT esRNTContract = new esRNT();
        
        console.log("esRNT deployed to:", address(esRNTContract));

        vm.stopBroadcast();
    }
}
