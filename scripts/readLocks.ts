import { createPublicClient, http, formatUnits, keccak256, toHex } from 'viem';
import { anvil } from 'viem/chains';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

// 合约 ABI - 基于 esRNT.sol 自动生成的函数
const esRNTAbi = [
  {
    "inputs": [{"internalType": "uint256", "name": "index", "type": "uint256"}],
    "name": "_locks",
    "outputs": [
      {"internalType": "address", "name": "user", "type": "address"},
      {"internalType": "uint256", "name": "startTime", "type": "uint256"},
      {"internalType": "uint256", "name": "amount", "type": "uint256"}
    ],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

async function readLocks() {
  try {
    // 创建 Viem 客户端连接到 Anvil
    const client = createPublicClient({
      chain: anvil,
      transport: http('http://localhost:8545'),
    });

    // 从部署输出中读取合约地址
    const deploymentPath = join(process.cwd(), 'broadcast', 'Deploy.s.sol', '31337', 'run-latest.json');
    let contractAddress: string;

    try {
      const deploymentData = JSON.parse(readFileSync(deploymentPath, 'utf8'));
      contractAddress = deploymentData.transactions[0].contractAddress;
      console.log(`📄 从部署文件读取到合约地址: ${contractAddress}`);
    } catch (error) {
      console.log('⚠️  无法读取部署文件，请手动输入合约地址');
      // 如果无法读取部署文件，使用默认地址（需要用户手动部署）
      contractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3'; // 默认地址
      console.log(`🔧 使用默认合约地址: ${contractAddress}`);
    }

    // 从存储中读取数组长度（存储在槽位 0）
    const arrayLengthSlot = '0x0000000000000000000000000000000000000000000000000000000000000000';
    const arrayLengthHex = await client.getStorageAt({
      address: contractAddress as `0x${string}`,
      slot: arrayLengthSlot,
    });

    const locksLength = parseInt(arrayLengthHex || '0x0', 16);
    console.log(`📊 发现 ${locksLength} 个 locks`);

    if (locksLength === 0) {
      console.log('ℹ️  合约中没有 locks 数据');
      writeFileSync('logs.txt', 'No locks found in contract\n');
      return;
    }

    // 逐个读取每个 lock 数据
    let output = '';
    console.log('\n🔒 Locks 数据:');
    console.log('='.repeat(60));

    for (let i = 0; i < locksLength; i++) {
      try {
        const lock = await client.readContract({
          address: contractAddress as `0x${string}`,
          abi: esRNTAbi,
          functionName: '_locks',
          args: [BigInt(i)],
        });

        const user = lock[0];
        const startTime = lock[1].toString();
        const amount = formatUnits(lock[2], 18); // 假设代币有 18 位小数

        const line = `locks[${i}]: user: ${user}, startTime: ${startTime}, amount: ${amount}`;
        console.log(line);
        output += line + '\n';
      } catch (error) {
        console.error(`❌ 读取 locks[${i}] 时出错:`, error);
        const errorLine = `locks[${i}]: Error reading data`;
        console.log(errorLine);
        output += errorLine + '\n';
      }
    }

    // 写入 logs.txt 文件
    writeFileSync('logs.txt', output);
    console.log('\n✅ 数据已写入 logs.txt 文件');

  } catch (error) {
    console.error('❌ 读取 locks 数据时出错:', error);
    
    // 写入错误日志
    const errorLog = `Error reading locks: ${error instanceof Error ? error.message : String(error)}\n`;
    writeFileSync('logs.txt', errorLog);
  }
}

// 执行脚本
readLocks();
