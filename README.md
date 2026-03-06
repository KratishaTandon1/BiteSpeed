# Identity Reconciliation Service

A specialized backend service built for **Bitespeed** to consolidate user identities across multiple purchases.

## 🎯 The Problem
When a user shops multiple times with different email/phone combinations, they often end up with fragmented profiles. This service links those fragments into a single identity.

## 🚀 Features
- **Smart Linking**: Connects new contact info to existing primary accounts.
- **Primary-to-Secondary Conversion**: Automatically merges two primary accounts when a link is discovered.
- **Consolidated Response**: Returns a complete history of emails, phones, and linked IDs.

## 🛠 Tech Stack
- **Runtime**: Node.js & TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL (Neon)

## 🚦 API Reference
### Identify User
`POST /identify`

**Payload:**
```json
{
  "email": "test@example.com",
  "phoneNumber": "123456"
}
