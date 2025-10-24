import { NextResponse } from 'next/server';
import { JsonRpcProvider, Wallet } from 'ethers';

const NETWORK_EXPLORERS: Record<string, string> = {
  sepolia: 'https://sepolia.etherscan.io/tx',
  amoy: 'https://www.oklink.com/amoy/tx',
  'matic-amoy': 'https://www.oklink.com/amoy/tx',
};

function getWallet() {
  const rpcUrl = process.env.SEPOLIA_RPC_URL;
  const privateKey = process.env.SEPOLIA_PRIVATE_KEY;
  if (!rpcUrl || !privateKey) {
    return null;
  }
  const provider = new JsonRpcProvider(rpcUrl);
  return new Wallet(privateKey, provider);
}

export async function POST(request: Request) {
  const { hash } = await request.json();
  if (typeof hash !== 'string' || !/^[0-9a-fA-F]{64}$/.test(hash)) {
    return NextResponse.json(
      { error: 'hash must be 64 hex characters' },
      { status: 400 },
    );
  }

  const wallet = getWallet();
  if (!wallet) {
    return NextResponse.json({
      txHash: `offline-${hash.slice(0, 10)}`,
      explorer: null,
      simulated: true,
    });
  }

  try {
    const txResponse = await wallet.sendTransaction({
      to: wallet.address,
      value: 0,
      data: `0x${hash}`,
    });
    const receipt = await txResponse.wait(1);
    if (!receipt) {
      throw new Error('No receipt returned from provider.');
    }
    const provider = wallet.provider;
    if (!provider) {
      throw new Error('Wallet provider not available.');
    }
    const network = (await provider.getNetwork()).name.toLowerCase();
    const explorerBase =
      NETWORK_EXPLORERS[network] ?? NETWORK_EXPLORERS.sepolia;
    return NextResponse.json({
      txHash: receipt.hash,
      explorer: `${explorerBase}/${receipt.hash}`,
    });
  } catch (error) {
    console.error('Anchor transaction failed', error);
    return NextResponse.json(
      { error: 'Failed to broadcast transaction.' },
      { status: 502 },
    );
  }
}
