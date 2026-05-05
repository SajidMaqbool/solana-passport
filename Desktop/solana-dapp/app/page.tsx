'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { Connection, PublicKey, SystemProgram, Transaction, TransactionInstruction } from '@solana/web3.js';
import { useState } from 'react';
import Image from 'next/image';

const PROGRAM_ID = new PublicKey("AqhjherKgRbz4NpjVx7XrKTzvuJsYVDG9ZmTffGTy7LH");

export default function Home() {
  const { publicKey, signTransaction, connected, select, wallets } = useWallet();
  const [status, setStatus] = useState('');
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  const phantomWallet = wallets.find(w => w.adapter.name === 'Phantom');
  const getConnection = () => new Connection('https://api.devnet.solana.com', 'confirmed');

  const mintPassport = async () => {
    if (!publicKey || !signTransaction) return;
    try {
      setLoading(true); setStatus('Minting passport...');
      const connection = getConnection();
      const [pda] = PublicKey.findProgramAddressSync([Buffer.from('passport'), publicKey.toBuffer()], PROGRAM_ID);
      const tx = new Transaction().add(new TransactionInstruction({
        keys: [
          { pubkey: pda, isSigner: false, isWritable: true },
          { pubkey: publicKey, isSigner: true, isWritable: true },
          { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
        ],
        programId: PROGRAM_ID,
        data: Buffer.from([107,136,98,163,167,217,174,84]),
      }));
      tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
      tx.feePayer = publicKey;
      const signed = await signTransaction(tx);
      const sig = await connection.sendRawTransaction(signed.serialize());
      await connection.confirmTransaction(sig, 'confirmed');
      setStatus('✅ Passport minted!');
    } catch (err: any) { setStatus('❌ ' + err.message); }
    finally { setLoading(false); }
  };

  const verifyPassport = async () => {
    if (!publicKey || !signTransaction) return;
    try {
      setLoading(true); setStatus('Verifying...');
      const connection = getConnection();
      const [pda] = PublicKey.findProgramAddressSync([Buffer.from('passport'), publicKey.toBuffer()], PROGRAM_ID);
      const tx = new Transaction().add(new TransactionInstruction({
        keys: [
          { pubkey: pda, isSigner: false, isWritable: true },
          { pubkey: publicKey, isSigner: true, isWritable: false },
        ],
        programId: PROGRAM_ID,
        data: Buffer.from([206,202,41,95,174,165,38,208]),
      }));
      tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
      tx.feePayer = publicKey;
      const signed = await signTransaction(tx);
      const sig = await connection.sendRawTransaction(signed.serialize());
      await connection.confirmTransaction(sig, 'confirmed');
      setStatus('✅ Verified!');
      setVerified(true);
    } catch (err: any) { setStatus('❌ ' + err.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', color: '#e2e8f0', fontFamily: 'Arial, sans-serif' }}>
      {/* Navbar */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 32px', background: '#1e293b', borderBottom: '1px solid #334155' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Image src="/umt-logo.png" alt="UMT" width={40} height={40} />
          <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#f1f5f9' }}>Solana Passport</span>
        </div>
        {publicKey ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ color: '#4ade80', fontSize: '14px', fontWeight: '600' }}>
              {publicKey.toBase58().slice(0,6)}...{publicKey.toBase58().slice(-4)}
            </span>
            <button onClick={() => select(null)} style={{ background: '#dc2626', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
              Disconnect
            </button>
          </div>
        ) : (
          <button onClick={() => phantomWallet && select(phantomWallet.adapter.name)} style={{ background: '#7c3aed', color: 'white', border: 'none', padding: '10px 22px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' }}>
            👻 Connect Wallet
          </button>
        )}
      </nav>

      {/* Hero */}
      <main style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '60px', textAlign: 'center', padding: '60px 20px 0' }}>
        <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: '#f1f5f9', marginBottom: '12px' }}>
          Proof of <span style={{ color: '#a78bfa' }}>Personhood</span>
        </h1>
        <p style={{ fontSize: '18px', color: '#94a3b8', maxWidth: '480px', lineHeight: '1.6', marginBottom: '40px' }}>
          Verifying you&apos;re a real unique human on Solana — without revealing your identity.
        </p>

        {connected ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            {verified && (
              <div style={{ background: '#14532d', border: '1px solid #22c55e', borderRadius: '12px', padding: '16px 24px', marginBottom: '8px' }}>
                <span style={{ color: '#4ade80', fontSize: '18px', fontWeight: 'bold' }}>✅ You are a verified human! 🎉</span>
              </div>
            )}
            
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button onClick={mintPassport} disabled={loading} style={{ background: '#7c3aed', color: 'white', border: 'none', padding: '14px 30px', fontSize: '17px', borderRadius: '12px', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 'bold', opacity: loading ? 0.6 : 1 }}>
                🪪 Mint My Passport
              </button>
              <button onClick={verifyPassport} disabled={loading} style={{ background: '#06b6d4', color: 'white', border: 'none', padding: '14px 30px', fontSize: '17px', borderRadius: '12px', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 'bold', opacity: loading ? 0.6 : 1 }}>
                🔍 Verify Passport
              </button>
            </div>
            
            {status && (
              <p style={{ color: status.includes('✅') ? '#4ade80' : '#fbbf24', fontSize: '15px', marginTop: '8px', background: '#1e293b', padding: '10px 20px', borderRadius: '8px' }}>
                {status}
              </p>
            )}
          </div>
        ) : (
          <p style={{ color: '#fbbf24', fontSize: '17px' }}>👆 Connect your wallet to get started</p>
        )}
      </main>

      {/* Footer */}
      <footer style={{ position: 'fixed', bottom: 0, width: '100%', textAlign: 'center', padding: '14px', background: '#1e293b', borderTop: '1px solid #334155', color: '#94a3b8', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        <Image src="/umt-logo.png" alt="UMT" width={18} height={18} />
        Built with ❤️ at UMT Lahore
      </footer>
    </div>
  );
}