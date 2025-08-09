import React, { useState, useEffect } from 'react';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Card } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Coins, Star, Wallet } from 'lucide-react';
import './App.css';

function App() {
  const [tonAmount, setTonAmount] = useState(1);
  const [starsAmount, setStarsAmount] = useState(100);
  const [isLoading, setIsLoading] = useState(false);

  // TON wallet address from requirements
  const tonWalletAddress = "UQAf_FUzlTu_NF3EieKVt98edM1jCEWjjYZll69uLPG2Ydvs";

  const handleTonPayment = () => {
    if (tonAmount < 1 || tonAmount > 10000) {
      alert('TON amount must be between 1 and 10,000');
      return;
    }
    
    // Create Tonkeeper deep link
    const tonkeeperUrl = `https://app.tonkeeper.com/transfer/${tonWalletAddress}?amount=${tonAmount * 1000000000}&text=Donation`;
    window.open(tonkeeperUrl, '_blank');
  };

  const handleStarsPayment = async () => {
    if (starsAmount < 100 || starsAmount > 100000) {
      alert('Stars amount must be between 100 and 100,000');
      return;
    }
    
    setIsLoading(true);
    try {
      // This will be implemented with Telegram Bot integration
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/create-stars-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: starsAmount })
      });
      
      const data = await response.json();
      if (data.invoice_url) {
        window.open(data.invoice_url, '_blank');
      }
    } catch (error) {
      alert('Stars payment not configured yet. Please contact admin.');
    }
    setIsLoading(false);
  };

  // Telegram Web App initialization
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      
      // Set theme colors
      tg.setHeaderColor('#000000');
      tg.setBackgroundColor('#0a0a0a');
    }
  }, []);

  return (
    <div className="app-container">
      <div className="stars-background"></div>
      <div className="content-wrapper">
        
        {/* Header */}
        <div className="header-section">
          <div className="logo-container">
            <img 
              src="https://ton.org/download/ton_symbol.png" 
              alt="TON Logo" 
              className="ton-logo"
              onError={(e) => {
                e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjMDA5N0ZGIiByeD0iMjAiLz4KPHRleHQgeD0iNTAiIHk9IjU1IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSJ3aGl0ZSIgZm9udC1zaXplPSIyNCIgZm9udC13ZWlnaHQ9ImJvbGQiPkRPTjwvdGV4dD4KPC9zdmc+';
              }}
            />
          </div>
          <h1 className="main-title">TON Donation</h1>
          <p className="subtitle">Support the TON Blockchain ecosystem</p>
        </div>

        {/* Payment Cards */}
        <div className="payment-cards">
          
          {/* TON Payment Card */}
          <Card className="payment-card ton-card">
            <div className="card-header">
              <div className="payment-icon">
                <Coins size={24} />
              </div>
              <h3 className="card-title">Pay with TON</h3>
              <Badge className="chain-badge">TON Network</Badge>
            </div>
            
            <div className="amount-section">
              <label className="amount-label">Amount (TON)</label>
              <div className="amount-input-wrapper">
                <Input
                  type="number"
                  min="1"
                  max="10000"
                  value={tonAmount}
                  onChange={(e) => setTonAmount(Number(e.target.value))}
                  className="amount-input"
                  placeholder="Enter TON amount"
                />
                <span className="currency-symbol">TON</span>
              </div>
              <div className="amount-limits">Min: 1 TON • Max: 10,000 TON</div>
            </div>

            <Button 
              onClick={handleTonPayment}
              className="payment-button ton-button"
              size="lg"
            >
              <Wallet size={20} />
              Pay with Tonkeeper
            </Button>
          </Card>

          {/* Stars Payment Card */}
          <Card className="payment-card stars-card">
            <div className="card-header">
              <div className="payment-icon stars-icon">
                <Star size={24} />
              </div>
              <h3 className="card-title">Pay with Stars</h3>
              <Badge className="telegram-badge">Telegram</Badge>
            </div>
            
            <div className="amount-section">
              <label className="amount-label">Amount (Stars)</label>
              <div className="amount-input-wrapper">
                <Input
                  type="number"
                  min="100"
                  max="100000"
                  value={starsAmount}
                  onChange={(e) => setStarsAmount(Number(e.target.value))}
                  className="amount-input"
                  placeholder="Enter stars amount"
                />
                <span className="currency-symbol">⭐</span>
              </div>
              <div className="amount-limits">Min: 100 Stars • Max: 100,000 Stars</div>
            </div>

            <Button 
              onClick={handleStarsPayment}
              disabled={isLoading}
              className="payment-button stars-button"
              size="lg"
            >
              <Star size={20} />
              {isLoading ? 'Processing...' : 'Pay with Stars'}
            </Button>
          </Card>
        </div>

        {/* Footer */}
        <div className="footer-section">
          <p className="footer-text">
            Powered by TON Blockchain • Secure & Decentralized
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;