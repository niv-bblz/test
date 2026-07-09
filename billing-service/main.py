"""Billing service — charges users after validating them via auth-api."""

import os

import httpx
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="Billing Service")

AUTH_API_URL = os.getenv("AUTH_API_URL", "http://localhost:5001")


class ChargeRequest(BaseModel):
    user_id: str
    amount: float
    currency: str = "USD"
    description: str | None = None


class ChargeResponse(BaseModel):
    charge_id: str
    user_id: str
    user_email: str
    amount: float
    currency: str
    status: str


class InvoiceResponse(BaseModel):
    invoice_id: str
    user_id: str
    user_name: str
    charges: list[dict]
    total: float


@app.post("/api/billing/charge", response_model=ChargeResponse)
async def create_charge(request: ChargeRequest):
    # Call auth-api to validate the user exists and get their email
    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{AUTH_API_URL}/api/auth/users/{request.user_id}")
        if resp.status_code != 200:
            raise HTTPException(status_code=400, detail="User not found")

        user_data = resp.json()
        user_email = user_data["email"]
        user_name = user_data["name"]
        user_status = user_data["status"]

    if user_status != "active":
        raise HTTPException(status_code=400, detail="User is not active")

    return ChargeResponse(
        charge_id="ch_123abc",
        user_id=request.user_id,
        user_email=user_email,
        amount=request.amount,
        currency=request.currency,
        status="succeeded",
    )


@app.get("/api/billing/invoices/{user_id}", response_model=InvoiceResponse)
async def get_invoice(user_id: str):
    # Call auth-api for user details
    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{AUTH_API_URL}/api/auth/users/{user_id}")
        if resp.status_code != 200:
            raise HTTPException(status_code=404, detail="User not found")

        user_data = resp.json()

    return InvoiceResponse(
        invoice_id="inv_456",
        user_id=user_id,
        user_name=user_data["name"],
        charges=[
            {"amount": 99.99, "description": "Pro Plan", "date": "2024-03-01"},
        ],
        total=99.99,
    )
