from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from typing import Optional
import httpx
import json

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Telegram Bot configuration (will be set via environment variables)
TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "")

class StarsPaymentRequest(BaseModel):
    amount: int
    user_id: Optional[int] = None

class PaymentResponse(BaseModel):
    success: bool
    invoice_url: Optional[str] = None
    message: str

@app.get("/")
async def root():
    return {"message": "TON Donation API", "status": "active"}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "telegram_configured": bool(TELEGRAM_BOT_TOKEN)}

@app.post("/api/create-stars-payment")
async def create_stars_payment(payment_request: StarsPaymentRequest):
    """Create a Telegram Stars payment invoice"""
    
    if not TELEGRAM_BOT_TOKEN:
        raise HTTPException(
            status_code=503, 
            detail="Telegram bot not configured. Please set TELEGRAM_BOT_TOKEN environment variable."
        )
    
    if payment_request.amount < 100 or payment_request.amount > 100000:
        raise HTTPException(
            status_code=400, 
            detail="Stars amount must be between 100 and 100,000"
        )
    
    try:
        # Create invoice using Telegram Bot API
        async with httpx.AsyncClient() as client:
            # Create invoice payload
            invoice_data = {
                "title": "TON Donation",
                "description": f"Donation of {payment_request.amount} Telegram Stars",
                "payload": f"donation_{payment_request.amount}",
                "currency": "XTR",  # Telegram Stars currency code
                "prices": [{"label": f"{payment_request.amount} Stars", "amount": payment_request.amount}]
            }
            
            response = await client.post(
                f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/createInvoiceLink",
                json=invoice_data,
                headers={"Content-Type": "application/json"}
            )
            
            result = response.json()
            
            if result.get("ok"):
                return PaymentResponse(
                    success=True,
                    invoice_url=result["result"],
                    message="Payment invoice created successfully"
                )
            else:
                raise HTTPException(
                    status_code=400,
                    detail=f"Failed to create invoice: {result.get('description', 'Unknown error')}"
                )
                
    except httpx.RequestError as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to connect to Telegram API: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Internal server error: {str(e)}"
        )

@app.post("/api/webhook/telegram")
async def telegram_webhook(update: dict):
    """Handle Telegram webhook updates for payment confirmations"""
    
    try:
        # Handle successful payment
        if "pre_checkout_query" in update:
            pre_checkout_query = update["pre_checkout_query"]
            query_id = pre_checkout_query["id"]
            
            # Answer pre-checkout query
            async with httpx.AsyncClient() as client:
                await client.post(
                    f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/answerPreCheckoutQuery",
                    json={"pre_checkout_query_id": query_id, "ok": True}
                )
        
        elif "message" in update and "successful_payment" in update["message"]:
            # Payment was successful
            successful_payment = update["message"]["successful_payment"]
            amount = successful_payment["total_amount"]
            
            # Here you can add logic to handle successful payments
            # For example: update database, send confirmation, etc.
            print(f"Payment successful: {amount} stars")
        
        return {"status": "ok"}
        
    except Exception as e:
        print(f"Webhook error: {str(e)}")
        return {"status": "error", "message": str(e)}

@app.get("/api/ton-info")
async def get_ton_info():
    """Get TON wallet information and payment details"""
    return {
        "wallet_address": "UQAf_FUzlTu_NF3EieKVt98edM1jCEWjjYZll69uLPG2Ydvs",
        "min_amount": 1,
        "max_amount": 10000,
        "currency": "TON",
        "network": "TON Mainnet"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)