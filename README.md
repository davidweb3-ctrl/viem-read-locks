# Viem Read Locks

使用 **Foundry + Anvil + Viem.js** 读取本地部署合约中 `_locks` 动态数组的链上存储数据。本项目展示了两种不同的数据读取方式：**合约函数调用**和**直接存储访问**。

## 🏗️ 项目结构

```
viem-read-locks/
├── contracts/
│   └── esRNT.sol              # 包含 _locks 数组的智能合约
├── scripts/
│   ├── readLocks.ts           # 使用合约函数读取数据
│   └── readLocksStorage.ts    # 使用 getStorageAt 直接读取存储
├── script/
│   ├── Deploy.s.sol           # 部署脚本
│   └── AddTestData.s.sol      # 添加测试数据脚本（已弃用）
├── foundry.toml               # Foundry 配置
├── package.json               # Node.js 依赖
├── logs.txt                   # 输出日志文件
└── README.md                  # 项目说明
```

## 🚀 快速开始

### 1. 启动 Anvil 本地节点

```bash
anvil
```

### 2. 部署合约

在新的终端窗口中：

```bash
# 设置私钥环境变量
export PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

# 部署合约（合约构造函数会自动创建 11 个测试 locks）
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
```

### 3. 读取 locks 数据

#### 方式一：使用合约函数调用（推荐）

```bash
npm run read-locks
```

#### 方式二：使用直接存储访问

```bash
npm run read-storage
```

## 📊 输出格式

两种方式都会输出相同格式的数据：

```
locks[0]: user: 0x0000000000000000000000000000000000000001, startTime: 3521093650, amount: 1
locks[1]: user: 0x0000000000000000000000000000000000000002, startTime: 3521093649, amount: 2
locks[2]: user: 0x0000000000000000000000000000000000000003, startTime: 3521093648, amount: 3
...
locks[10]: user: 0x000000000000000000000000000000000000000b, startTime: 3521093640, amount: 11
```

数据同时会写入 `logs.txt` 文件。

## 🔍 技术实现对比

| 特性 | `readLocks.ts` | `readLocksStorage.ts` |
|------|----------------|----------------------|
| **读取方式** | 合约函数调用 | 直接存储访问 |
| **依赖** | 合约 ABI | 存储布局知识 |
| **复杂度** | 中等 | 高 |
| **可靠性** | 高 | 中等 |
| **适用场景** | 正常开发 | 调试分析 |

### readLocks.ts - 合约函数调用

- 使用 Solidity 自动生成的 `_locks(uint256)` 函数
- 通过 `getStorageAt` 读取数组长度
- 逐个调用合约函数获取数据
- 自动处理数据类型转换

### readLocksStorage.ts - 直接存储访问

- 直接读取存储槽位数据
- 手动计算存储布局和槽位位置
- 手动解析十六进制数据
- 可以读取任何存储数据，包括未暴露的

## 📋 合约详情

### esRNT.sol

```solidity
contract esRNT {
    struct LockInfo {
        address user;
        uint256 startTime;
        uint256 amount;
    }
    
    LockInfo[] public _locks;

    constructor() { 
        for (uint256 i = 0; i < 11; i++) {
            _locks.push(LockInfo(
                address(uint160(i+1)), 
                uint64(block.timestamp*2-i), 
                1e18*(i+1)
            ));
        }
    }
}
```

### 存储布局

- **槽位 0**: 存储数组长度 (11)
- **槽位 keccak256(0)**: 存储第一个 LockInfo 结构体
- **每个 LockInfo 占用 3 个槽位**:
  - 槽位 1: address user (20 bytes)
  - 槽位 2: uint256 startTime (32 bytes)
  - 槽位 3: uint256 amount (32 bytes)

## 🛠️ 技术栈

- **Foundry**: 智能合约开发和测试框架
- **Anvil**: 本地以太坊节点
- **Viem.js**: 以太坊客户端库
- **TypeScript**: 类型安全的 JavaScript

## 📝 可用命令

```bash
# 部署合约
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast

# 使用合约函数读取数据
npm run read-locks

# 使用存储访问读取数据
npm run read-storage

# 启动本地节点
anvil
```

## 🎯 学习价值

本项目展示了：

1. **Solidity 存储机制**: 动态数组的存储布局
2. **两种数据读取方式**: 高级抽象 vs 底层访问
3. **Viem.js 使用**: 合约调用和存储访问
4. **Foundry 开发流程**: 合约部署和脚本执行

适合学习 Web3 开发、智能合约存储机制和以太坊客户端库的使用。