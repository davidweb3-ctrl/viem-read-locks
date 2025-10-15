import { createPublicClient, http, keccak256, toHex, formatUnits } from 'viem';
import { anvil } from 'viem/chains';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

async function readLocksFromStorage() {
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
      console.log('⚠️  无法读取部署文件，使用默认地址');
      contractAddress = '0x4ed7c70F96B99c776995fB64377f0d4aB3B0e1C1';
      console.log(`🔧 使用合约地址: ${contractAddress}`);
    }

    // 读取数组长度（存储在槽位 0）
    const arrayLengthSlot = '0x0000000000000000000000000000000000000000000000000000000000000000';
    const arrayLengthHex = await client.getStorageAt({
      address: contractAddress as `0x${string}`,
      slot: arrayLengthSlot,
    });

    const arrayLength = parseInt(arrayLengthHex || '0x0', 16);
    console.log(`📊 从存储中读取到数组长度: ${arrayLength}`);

    if (arrayLength === 0) {
      console.log('ℹ️  合约中没有 locks 数据');
      writeFileSync('logs.txt', 'No locks found in contract storage\n');
      return;
    }

    // 计算数组数据存储的起始槽位
    // 对于动态数组，数据存储在 keccak256(0) 位置
    const arrayDataStartSlot = keccak256(toHex(0, { size: 32 }));
    console.log(`🔍 数组数据起始槽位: ${arrayDataStartSlot}`);

    let output = '';
    console.log('\n🔒 从存储中读取的 Locks 数据:');
    console.log('='.repeat(80));

    // 读取每个 LockInfo 结构体
    for (let i = 0; i < arrayLength; i++) {
      // 每个 LockInfo 结构体占用 3 个槽位
      const baseSlot = BigInt(arrayDataStartSlot) + BigInt(i * 3);
      
      // 读取 user (address) - 存储在第一个槽位
      const userSlot = toHex(baseSlot, { size: 32 });
      const userHex = await client.getStorageAt({
        address: contractAddress as `0x${string}`,
        slot: userSlot,
      });
      
      // 读取 startTime (uint256) - 存储在第二个槽位
      const startTimeSlot = toHex(baseSlot + 1n, { size: 32 });
      const startTimeHex = await client.getStorageAt({
        address: contractAddress as `0x${string}`,
        slot: startTimeSlot,
      });
      
      // 读取 amount (uint256) - 存储在第三个槽位
      const amountSlot = toHex(baseSlot + 2n, { size: 32 });
      const amountHex = await client.getStorageAt({
        address: contractAddress as `0x${string}`,
        slot: amountSlot,
      });

      // 解析数据
      const user = userHex ? `0x${userHex.slice(-40)}` : '0x0000000000000000000000000000000000000000';
      const startTime = startTimeHex ? parseInt(startTimeHex, 16).toString() : '0';
      const amount = amountHex ? formatUnits(BigInt(amountHex), 18) : '0';

      const line = `locks[${i}]: user: ${user}, startTime: ${startTime}, amount: ${amount}`;
      console.log(line);
      output += line + '\n';
    }

    // 写入 logs.txt 文件
    writeFileSync('logs.txt', output);
    console.log('\n✅ 数据已写入 logs.txt 文件');

  } catch (error) {
    console.error('❌ 读取存储数据时出错:', error);
    
    // 写入错误日志
    const errorLog = `Error reading storage: ${error instanceof Error ? error.message : String(error)}\n`;
    writeFileSync('logs.txt', errorLog);
  }
}

// 执行脚本
readLocksFromStorage();
