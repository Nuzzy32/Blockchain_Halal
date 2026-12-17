// Deploy CattleRegistry lalu berikan peran ke wallet aktor demo.
//
//   Simulasi in-process: npx hardhat run scripts/deploy.js
//   Node lokal:          npx hardhat run scripts/deploy.js --network localhost
//   Polygon Amoy:        npx hardhat run --build-profile production scripts/deploy.js --network amoy
import { network } from 'hardhat'

// Wallet aktor demo yang sama dengan purwarupa v0 (docs/deployment.md). Alamat publik, bukan rahasia.
const V0_ACTORS = [
  ['FARMER_ROLE', '0x060b8A144800DAB4b638c3e350613BE744aF8A6c'], // Peternak
  ['ABATTOIR_ROLE', '0x4cb58bd06DE17e01079441Ebcd98DCE11238b476'], // RumahPotong
  ['DISTRIBUTOR_ROLE', '0x6a9f05b6D81a5061a85ef2B3998b9dB811717e11'], // Distributor
]

// Jaringan simulasi (node lokal atau in-process) memakai akun tes Hardhat #1-#3, supaya
// frontend bisa dicoba dengan akun yang di-import ke MetaMask. Kunci akun ini publik.
const LOCAL_NETWORKS = ['localhost', 'default']

const { ethers, networkName } = await network.create()
const signers = await ethers.getSigners()
const deployer = signers[0]
const ACTORS = LOCAL_NETWORKS.includes(networkName)
  ? [
      ['FARMER_ROLE', signers[1].address],
      ['ABATTOIR_ROLE', signers[2].address],
      ['DISTRIBUTOR_ROLE', signers[3].address],
    ]
  : V0_ACTORS

console.log(`Jaringan : ${networkName}`)
console.log(`Deployer : ${deployer.address}`)

// Di Amoy, kunci di keystore harus milik wallet Owner: deployer menjadi admin kontrak selamanya.
const OWNER = '0x088Da3284A7Ee0735e2b7962ce2e236F148A51db'
if (!LOCAL_NETWORKS.includes(networkName) && deployer.address !== OWNER) {
  throw new Error(`Kunci AMOY_PRIVATE_KEY milik ${deployer.address}, bukan Owner ${OWNER}. Ganti dengan: npx hardhat keystore set AMOY_PRIVATE_KEY --force`)
}

// Di Amoy biaya ditetapkan sendiri: estimasi otomatis pernah memberi maxFee 37 gwei, padahal
// Polygon menolak tip di bawah 25 gwei di atas base fee 30 gwei, jadi transaksinya macet selamanya.
// nonce 'latest' menimpa transaksi lama yang macet (biaya 80 gwei > 110% transaksi lama).
const overrides = LOCAL_NETWORKS.includes(networkName) ? {} : { gasPrice: ethers.parseUnits('80', 'gwei') }
const nonce = LOCAL_NETWORKS.includes(networkName) ? undefined : await ethers.provider.getTransactionCount(deployer.address, 'latest')

const registry = await ethers.deployContract('CattleRegistry', [], { ...overrides, nonce })
const deployReceipt = await registry.deploymentTransaction().wait()
const address = await registry.getAddress()
console.log(`Contract : ${address}`)
console.log(`Tx deploy: ${deployReceipt.hash}`)
console.log(`Blok     : ${deployReceipt.blockNumber}`)

for (const [roleName, account] of ACTORS) {
  const role = await registry[roleName]()
  const receipt = await (await registry.grantRole(account, role, overrides)).wait()
  console.log(`${roleName.padEnd(16)} → ${account}  tx ${receipt.hash}`)
}
