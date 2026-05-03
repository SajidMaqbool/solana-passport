'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { Connection, PublicKey, SystemProgram } from '@solana/web3.js';
import * as anchor from '@coral-xyz/anchor';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { Buffer } from 'buffer';

const WalletMultiButton = dynamic(
  () => import('@solana/wallet-adapter-react-ui').then(mod => mod.WalletMultiButton),
  { ssr: false }
);

const idl: any = {
  "address": "AqhjherKgRbz4NpjVx7XrKTzvuJsYVDG9ZmTffGTy7LH",
  "metadata": { "name": "solana_passport", "version": "0.1.0", "spec": "0.1.0" },
  "instructions": [
    {
      "name": "create_passport",
      "discriminator": [107, 136, 98, 163, 167, 217, 174, 84],
      "accounts": [
        { "name": "passport", "writable": true, "pda": { "seeds": [{ "kind": "const", "value": [112, 97, 115, 115, 112, 111, 114, 116] }, { "kind": "account", "path": "user" }] } },
        { "name": "user", "writable": true, "signer": true },
        { "name": "system_program", "address": "11111111111111111111111111111111" }
      ],
      "args": []
    },
    {
      "name": "verify_passport",
      "discriminator": [206, 202, 41, 95, 174, 165, 38, 208],
      "accounts": [
        { "name": "passport", "writable": true, "pda": { "seeds": [{ "kind": "const", "value": [112, 97, 115, 115, 112, 111, 114, 116] }, { "kind": "account", "path": "user" }] } },
        { "name": "user", "writable": true, "signer": true }
      ],
      "args": []
    }
  ],
  "accounts": [{ "name": "Passport", "discriminator": [18, 61, 245, 239, 6, 15, 18, 34] }],
  "types": [{ "name": "Passport", "type": { "kind": "struct", "fields": [{ "name": "owner", "type": "pubkey" }, { "name": "is_verified", "type": "bool" }, { "name": "bump", "type": "u8" }] } }]
};

export default function Home() {
  const { publicKey, signTransaction, connected } = useWallet();
  const [status, setStatus] = useState('');
  const [verified, setVerified] = useState(false);
  const [txSig, setTxSig] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const getProvider = () => {
    if (!publicKey || !signTransaction) return null;
    const connection = new Connection('https://api.devnet.solana.com', 'confirmed');
    return new anchor.AnchorProvider(
      connection,
      { publicKey, signTransaction, signAllTransactions: async (txs: any) => txs } as any,
      { commitment: 'confirmed' }
    );
  };

  const mintPassport = async () => {
    if (!publicKey || !signTransaction) { alert('Wallet connect karo!'); return; }
    try {
      setStatus('Creating passport...');
      const provider = getProvider(); if (!provider) return;
      const program = new anchor.Program(idl, provider);
      const [pda] = PublicKey.findProgramAddressSync(
        [Buffer.from('passport'), publicKey.toBuffer()],
        new PublicKey(idl.address)
      );
      const tx = await program.methods.createPassport().accounts({
        passport: pda,
        user: publicKey,
        systemProgram: SystemProgram.programId,
      }).rpc();
      setTxSig(tx);
      setStatus('✅ Passport Minted Successfully!');
    } catch (err: any) {
      setStatus('❌ Error: ' + (err.message || 'Unknown'));
    }
  };

  const verifyPassport = async () => {
    if (!publicKey || !signTransaction) { alert('Wallet connect karo!'); return; }
    try {
      setStatus('Verifying passport...');
      const provider = getProvider(); if (!provider) return;
      const program = new anchor.Program(idl, provider);
      const [pda] = PublicKey.findProgramAddressSync(
        [Buffer.from('passport'), publicKey.toBuffer()],
        new PublicKey(idl.address)
      );
      const tx = await program.methods.verifyPassport().accounts({
        passport: pda,
        user: publicKey,
      }).rpc();
      setTxSig(tx);
      setStatus('✅ Passport Verified! You are Human! 🎉');
      setVerified(true);
    } catch (err: any) {
      setStatus('❌ Error: ' + (err.message || 'Unknown'));
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(to bottom right, #0a0a1a, #1b2838)', color: 'white', fontFamily: 'Arial' }}>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Image src="/umt-logo.png" alt="UMT" width={45} height={45} />
          <span style={{ fontSize: '20px', fontWeight: 'bold' }}>Solana Passport</span>
        </div>
        {mounted && <WalletMultiButton />}
      </nav>

      <main style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '80px', textAlign: 'center', padding: '0 20px' }}>
        <h1 style={{ fontSize: '56px', fontWeight: 'bold', background: 'linear-gradient(to right, #a855f7, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Proof of Personhood</h1>
        <p style={{ fontSize: '20px', color: '#aaa', maxWidth: '500px', marginBottom: '32px' }}>Verifying you&apos;re a real unique human on Solana — without revealing your identity.</p>

        {connected ? (
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: '#4ade80' }}>✅ {publicKey?.toBase58().slice(0, 6)}...{publicKey?.toBase58().slice(-4)}</p>
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button onClick={mintPassport} style={{ background: '#7c3aed', color: 'white', border: 'none', padding: '14px 28px', fontSize: '18px', borderRadius: '14px', cursor: 'pointer', fontWeight: 'bold' }}>🪪 Mint My Passport</button>
              <button onClick={verifyPassport} style={{ background: '#06b6d4', color: 'white', border: 'none', padding: '14px 28px', fontSize: '18px', borderRadius: '14px', cursor: 'pointer', fontWeight: 'bold' }}>🔍 Verify Passport</button>
            </div>
            {status && <p style={{ color: '#fbbf24', marginTop: '16px', fontSize: '14px', wordBreak: 'break-all' }}>{status}</p>}
            {txSig && <p style={{ color: '#94a3b8', fontSize: '12px', wordBreak: 'break-all' }}>TX: {txSig}</p>}
            {verified && <p style={{ color: '#4ade80', fontSize: '24px', marginTop: '16px' }}>✅ You are a verified human! 🎉</p>}
          </div>
        ) : (
          <p style={{ color: '#fbbf24', fontSize: '18px' }}>👆 Connect your wallet to get started</p>
        )}
      </main>

      <footer style={{ position: 'fixed', bottom: 0, width: '100%', textAlign: 'center', padding: '14px', background: 'rgba(0,0,0,0.3)', borderTop: '1px solid rgba(255,255,255,0.1)', color: '#888', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        <Image src="/umt-logo.png" alt="UMT" width={22} height={22} />
        Built with ❤️ at UMT Lahore
      </footer>
    </div>
  );
}